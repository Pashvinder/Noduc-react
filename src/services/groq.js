/*
 * Groq AI client calling the same-origin /api/groq server proxy so no API key is bundled in the browser.
 * Course concept: Promises, async/await, fetch API, backend proxy, auth bearer token forwarding.
 */
import { supabase, isSupabaseConfigured } from './supabase.js';

const GROQ_PROXY_ENDPOINT = '/api/groq';

async function getAccessToken({ forceRefresh = false } = {}) {
  if (!isSupabaseConfigured || !supabase) {
    return '';
  }

  if (forceRefresh) {
    const { data } = await supabase.auth.refreshSession();
    return data?.session?.access_token || '';
  }

  const { data } = await supabase.auth.getSession();
  if (data?.session?.access_token) {
    return data.session.access_token;
  }

  const { data: refreshed } = await supabase.auth.refreshSession();
  return refreshed?.session?.access_token || '';
}

async function sendProxyRequest(action, payload, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return fetch(GROQ_PROXY_ENDPOINT, {
    method: 'POST',
    headers,
    body: JSON.stringify({ action, payload }),
  });
}

async function askGroqProxy(action, payload) {
  let token = '';
  if (isSupabaseConfigured && supabase) {
    token = await getAccessToken();
    if (!token) {
      throw new Error('Please sign in to use AI features.');
    }
  }

  let response = await sendProxyRequest(action, payload, token);

  if (response.status === 401 && isSupabaseConfigured && supabase) {
    const refreshedToken = await getAccessToken({ forceRefresh: true });
    if (refreshedToken) {
      response = await sendProxyRequest(action, payload, refreshedToken);
    }
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error((data && data.error) || `Groq request failed (${response.status}).`);
  }

  if (!data || typeof data !== 'object') {
    throw new Error('Groq returned an invalid JSON response.');
  }

  return data;
}

export async function predictCareer(student) {
  const cleanStudent = {
    name: student?.name || '',
    branch: student?.branch || '',
    semester: student?.semester,
    cgpa: student?.cgpa,
    projects: student?.projects || 0,
    internships: student?.internships || 0,
    skills: Array.isArray(student?.skills)
      ? student.skills.map((s) => ({ name: s?.name || '', level: s?.level }))
      : [],
  };

  return askGroqProxy('predictCareer', { student: cleanStudent });
}

export async function findTeammates(projectIdea, students) {
  const summaries = (Array.isArray(students) ? students : []).map((s) => ({
    id: s.id,
    name: s.name,
    branch: s.branch,
    cgpa: s.cgpa,
    internships: s.internships || 0,
    skills: (s.skills || []).map((sk) => sk.name),
  }));

  return askGroqProxy('findTeammates', { projectIdea, students: summaries });
}

export async function getStudyTips({ semester, weakSubjects = [], lowAttendance = [] }) {
  const cleanWeak = (Array.isArray(weakSubjects) ? weakSubjects : []).map((s) => ({
    name: s?.name || '',
    total: s?.total ?? null,
  }));
  const cleanAtt = (Array.isArray(lowAttendance) ? lowAttendance : []).map((s) => ({
    name: s?.name || '',
    attendance: s?.attendance,
  }));

  return askGroqProxy('getStudyTips', {
    semester,
    weakSubjects: cleanWeak,
    lowAttendance: cleanAtt,
  });
}
