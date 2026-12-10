/*
 * Server-side Groq API proxy handler used by Vercel Serverless Functions and Vite middleware.
 * Keeps GROQ_API_KEY strictly on the server while enforcing action validation and auth checks.
 */
const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_GROQ_MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];
const MAX_BODY_BYTES = 64 * 1024;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 30;

const rateBuckets = new Map();

export function resetRateLimit() {
  rateBuckets.clear();
}

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function sendJson(res, statusCode, data, extraHeaders = {}) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [key, value] of Object.entries(extraHeaders)) {
    res.setHeader(key, value);
  }
  res.end(JSON.stringify(data));
}

function sanitizeText(value, maxLen = 120) {
  return String(value ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function clampNumber(value, min, max, fallback = min) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function isAllowedOrigin(req, env) {
  const origin = req.headers?.origin;
  if (!origin) return true;

  let originHost = '';
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }

  const allowedHosts = [
    req.headers?.['x-forwarded-host'],
    req.headers?.host,
    env.VERCEL_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL,
    env.VERCEL_BRANCH_URL,
  ]
    .flatMap((val) => String(val || '').split(','))
    .map((val) => val.trim().toLowerCase())
    .filter(Boolean);

  return allowedHosts.length === 0 || allowedHosts.includes(originHost);
}

function checkRateLimit(req) {
  const forwarded = String(req.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = forwarded || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();

  if (rateBuckets.size > 500) {
    for (const [key, timestamps] of rateBuckets.entries()) {
      const active = timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (active.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, active);
    }
  }

  const recent = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    return false;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return true;
}

async function readJsonBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
        throw createHttpError(413, 'Request payload is too large.');
      }
      try {
        return req.body.trim() ? JSON.parse(req.body) : {};
      } catch {
        throw createHttpError(400, 'Invalid JSON request body.');
      }
    }
    if (Buffer.isBuffer(req.body)) {
      if (req.body.length > MAX_BODY_BYTES) {
        throw createHttpError(413, 'Request payload is too large.');
      }
      try {
        const text = req.body.toString('utf8').trim();
        return text ? JSON.parse(text) : {};
      } catch {
        throw createHttpError(400, 'Invalid JSON request body.');
      }
    }
    if (typeof req.body === 'object' && req.body !== null) {
      return req.body;
    }
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        reject(createHttpError(413, 'Request payload is too large.'));
        if (typeof req.destroy === 'function') req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(createHttpError(400, 'Invalid JSON request body.'));
      }
    });

    req.on('error', () => {
      if (settled) return;
      settled = true;
      reject(createHttpError(400, 'Failed to read request body.'));
    });
  });
}

async function verifySupabaseSession(req, env, fetchImpl) {
  const supabaseUrl = String(env.SUPABASE_URL || env.VITE_SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  const supabaseAnonKey = String(env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    return;
  }

  const authHeader = String(req.headers?.authorization || '').trim();
  if (!authHeader.startsWith('Bearer ')) {
    throw createHttpError(401, 'Authentication required. Please sign in.');
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    throw createHttpError(401, 'Authentication required. Please sign in.');
  }

  const authResponse = await fetchImpl(`${supabaseUrl}/auth/v1/user`, {
    method: 'GET',
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${token}`,
    },
  });

  if (authResponse.status === 401 || authResponse.status === 403) {
    throw createHttpError(401, 'Session expired. Please sign in again.');
  }
  if (!authResponse.ok) {
    throw createHttpError(502, 'Could not verify authentication session.');
  }
}

function buildPromptForAction(action, payload) {
  if (action === 'predictCareer') {
    const student = payload?.student;
    if (!student || typeof student !== 'object') {
      throw createHttpError(400, 'Student profile is required.');
    }

    const skillsText = (Array.isArray(student.skills) ? student.skills : [])
      .slice(0, 30)
      .map((skill) => {
        const name = sanitizeText(skill?.name, 60);
        if (!name) return '';
        return `${name} (${clampNumber(skill?.level, 0, 100, 0)}%)`;
      })
      .filter(Boolean)
      .join(', ');

    const prompt = `Suggest 3 career roles and 3 skill gaps for this student.
Name: ${sanitizeText(student.name, 80) || 'Student'}, Branch: ${sanitizeText(student.branch, 40) || 'General'}, Semester: ${clampNumber(student.semester, 1, 12, 1)}, CGPA: ${clampNumber(student.cgpa, 0, 10, 0)}, Projects: ${clampNumber(student.projects, 0, 50, 0)}, Internships: ${clampNumber(student.internships, 0, 20, 0)}, Skills: ${skillsText || 'None listed'}.
Return JSON: { "roles": [{ "title": "...", "reason": "..." }], "skillGaps": ["...", "...", "..."] }`;

    return { prompt };
  }

  if (action === 'findTeammates') {
    const projectIdea = sanitizeText(payload?.projectIdea, 500);
    if (!projectIdea) {
      throw createHttpError(400, 'Project idea is required.');
    }

    const rawStudents = Array.isArray(payload?.students) ? payload.students : [];
    if (rawStudents.length === 0) {
      return { earlyResult: { matches: [] } };
    }

    const summaries = rawStudents.slice(0, 100).map((student) => ({
      id: sanitizeText(student?.id, 80),
      name: sanitizeText(student?.name, 80),
      branch: sanitizeText(student?.branch, 40),
      cgpa: clampNumber(student?.cgpa, 0, 10, 0),
      internships: clampNumber(student?.internships, 0, 20, 0),
      skills: (Array.isArray(student?.skills) ? student.skills : [])
        .slice(0, 20)
        .map((skill) => sanitizeText(typeof skill === 'string' ? skill : skill?.name, 60))
        .filter(Boolean),
    }));

    const prompt = `Pick the top 3 best-matching students for this project idea: ${JSON.stringify(projectIdea)}.
Students: ${JSON.stringify(summaries)}.
Return JSON: { "matches": [{ "id": "...", "name": "...", "reason": "..." }] }`;

    return { prompt };
  }

  if (action === 'getStudyTips') {
    const semester = clampNumber(payload?.semester, 1, 12, 1);
    const weakSubjects = (Array.isArray(payload?.weakSubjects) ? payload.weakSubjects : []).slice(0, 15);
    const lowAttendance = (Array.isArray(payload?.lowAttendance) ? payload.lowAttendance : []).slice(0, 15);

    const weakList = weakSubjects
      .map((subject) => {
        const name = sanitizeText(subject?.name, 80);
        if (!name) return '';
        const total = subject?.total === null || subject?.total === undefined
          ? 'pending'
          : clampNumber(subject.total, 0, 100, 0);
        return `${name} (${total}/100)`;
      })
      .filter(Boolean)
      .join(', ');

    const attList = lowAttendance
      .map((subject) => {
        const name = sanitizeText(subject?.name, 80);
        if (!name) return '';
        return `${name} (${clampNumber(subject?.attendance, 0, 100, 0)}%)`;
      })
      .filter(Boolean)
      .join(', ');

    const prompt = `Give 3 short practical study tips for a semester ${semester} student.
Weak subjects: ${weakList || 'None'}.
Low attendance (<75%): ${attList || 'None'}.
Return JSON: { "tips": ["...", "...", "..."] }`;

    return { prompt };
  }

  throw createHttpError(400, 'Unsupported Groq action.');
}

export async function handleGroqRequest(req, res, env = process.env, fetchImpl = fetch) {
  try {
    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed.' }, { Allow: 'POST' });
      return;
    }

    if (!isAllowedOrigin(req, env)) {
      sendJson(res, 403, { error: 'Cross-origin requests are not allowed.' });
      return;
    }

    if (!checkRateLimit(req)) {
      sendJson(res, 429, { error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }

    await verifySupabaseSession(req, env, fetchImpl);

    const apiKey = String(env.GROQ_API_KEY || env.GROQ_KEY || '').trim();
    if (!apiKey) {
      sendJson(res, 500, {
        error: 'Groq API key is missing on the server. Set GROQ_API_KEY in environment variables.',
      });
      return;
    }

    const body = await readJsonBody(req);
    const { action, payload } = body && typeof body === 'object' ? body : {};
    const { prompt, earlyResult } = buildPromptForAction(action, payload);
    if (earlyResult) {
      sendJson(res, 200, earlyResult);
      return;
    }

    const configuredModel = String(env.GROQ_MODEL || '').trim();
    const candidateModels = configuredModel
      ? [configuredModel, ...DEFAULT_GROQ_MODELS.filter((m) => m !== configuredModel)]
      : DEFAULT_GROQ_MODELS;

    let upstream = null;
    for (let i = 0; i < candidateModels.length; i += 1) {
      const model = candidateModels[i];
      upstream = await fetchImpl(GROQ_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: 'Respond only with valid JSON.' },
            { role: 'user', content: prompt },
          ],
          temperature: 0.4,
          max_tokens: 1500,
          response_format: { type: 'json_object' },
        }),
      });

      // Fall back to the next supported model if Groq reports model_not_found (404).
      if (upstream.status !== 404 || i === candidateModels.length - 1) {
        break;
      }
    }

    if (!upstream || !upstream.ok) {
      const status = upstream ? upstream.status : 502;
      if (status === 429) {
        sendJson(res, 429, { error: 'Groq rate limit reached. Please try again shortly.' });
        return;
      }
      sendJson(res, 502, { error: `Groq request failed (${status}).` });
      return;
    }

    const data = await upstream.json();
    const content = data?.choices?.[0]?.message?.content || '';

    try {
      const parsed = JSON.parse(content);
      sendJson(res, 200, parsed);
    } catch {
      sendJson(res, 502, { error: 'Groq returned an invalid JSON response.' });
    }
  } catch (error) {
    const statusCode = error?.statusCode || 500;
    const message = error?.statusCode ? error.message : 'Unexpected error calling Groq proxy.';
    sendJson(res, statusCode, { error: message });
  }
}
