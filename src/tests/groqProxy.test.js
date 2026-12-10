/*
 * Unit tests for server-side Groq proxy and client service wrapper.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { handleGroqRequest, resetRateLimit } from '../../server/groqProxy.js';
import { predictCareer, findTeammates, getStudyTips } from '../services/groq.js';

function createMockRes() {
  const headers = {};
  let bodyText = '';
  return {
    statusCode: 200,
    headers,
    headersSent: false,
    setHeader(name, value) {
      headers[name.toLowerCase()] = value;
    },
    end(chunk) {
      this.headersSent = true;
      bodyText = chunk ? String(chunk) : '';
    },
    getJson() {
      return bodyText ? JSON.parse(bodyText) : null;
    },
    getRaw() {
      return bodyText;
    },
  };
}

describe('server/groqProxy handleGroqRequest', () => {
  beforeEach(() => {
    resetRateLimit();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects non-POST methods with 405', async () => {
    const res = createMockRes();
    await handleGroqRequest({ method: 'GET', headers: {} }, res, { GROQ_API_KEY: 'test-secret' });
    expect(res.statusCode).toBe(405);
    expect(res.headers.allow).toBe('POST');
  });

  it('rejects cross-origin requests when Origin mismatches Host', async () => {
    const res = createMockRes();
    await handleGroqRequest(
      {
        method: 'POST',
        headers: { host: 'nodus.vercel.app', origin: 'https://evil.example' },
        body: { action: 'predictCareer', payload: { student: { name: 'A' } } },
      },
      res,
      { GROQ_API_KEY: 'test-secret' }
    );
    expect(res.statusCode).toBe(403);
  });

  it('returns 500 without leaking secrets when GROQ_API_KEY is missing', async () => {
    const res = createMockRes();
    await handleGroqRequest(
      {
        method: 'POST',
        headers: { host: 'localhost:5173', origin: 'http://localhost:5173' },
        body: { action: 'predictCareer', payload: { student: { name: 'A' } } },
      },
      res,
      {}
    );
    expect(res.statusCode).toBe(500);
    expect(res.getJson().error).toContain('GROQ_API_KEY');
  });

  it('enforces Supabase JWT verification when Supabase env vars are configured', async () => {
    const mockFetch = vi.fn().mockResolvedValue({ ok: false, status: 401 });
    const resNoAuth = createMockRes();
    await handleGroqRequest(
      {
        method: 'POST',
        headers: { host: 'nodus.vercel.app', origin: 'https://nodus.vercel.app' },
        body: { action: 'predictCareer', payload: { student: { name: 'A' } } },
      },
      resNoAuth,
      {
        GROQ_API_KEY: 'test-secret',
        VITE_SUPABASE_URL: 'https://example.supabase.co',
        VITE_SUPABASE_ANON_KEY: 'anon-key',
      },
      mockFetch
    );
    expect(resNoAuth.statusCode).toBe(401);

    const resBadToken = createMockRes();
    await handleGroqRequest(
      {
        method: 'POST',
        headers: {
          host: 'nodus.vercel.app',
          origin: 'https://nodus.vercel.app',
          authorization: 'Bearer bad-jwt',
        },
        body: { action: 'predictCareer', payload: { student: { name: 'A' } } },
      },
      resBadToken,
      {
        GROQ_API_KEY: 'test-secret',
        VITE_SUPABASE_URL: 'https://example.supabase.co',
        VITE_SUPABASE_ANON_KEY: 'anon-key',
      },
      mockFetch
    );
    expect(resBadToken.statusCode).toBe(401);
    expect(mockFetch).toHaveBeenCalledWith(
      'https://example.supabase.co/auth/v1/user',
      expect.objectContaining({
        headers: expect.objectContaining({
          apikey: 'anon-key',
          Authorization: 'Bearer bad-jwt',
        }),
      })
    );
  });

  it('rejects unsupported actions with 400', async () => {
    const res = createMockRes();
    await handleGroqRequest(
      {
        method: 'POST',
        headers: {},
        body: { action: 'arbitraryPrompt', payload: { prompt: 'hack' } },
      },
      res,
      { GROQ_API_KEY: 'test-secret' },
      vi.fn()
    );
    expect(res.statusCode).toBe(400);
  });

  it('proxies predictCareer to Groq with server key and returns parsed JSON', async () => {
    const groqResult = {
      roles: [{ title: 'Backend Engineer', reason: 'Strong Node and DB skills' }],
      skillGaps: ['Docker', 'Testing', 'System Design'],
    };
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: JSON.stringify(groqResult) } }],
      }),
    });

    const res = createMockRes();
    await handleGroqRequest(
      {
        method: 'POST',
        headers: { host: 'localhost:5173', origin: 'http://localhost:5173' },
        body: {
          action: 'predictCareer',
          payload: {
            student: {
              name: 'Aarav',
              branch: 'CSE',
              semester: 5,
              cgpa: 8.7,
              projects: 3,
              internships: 1,
              skills: [{ name: 'React', level: 85 }],
            },
          },
        },
      },
      res,
      { GROQ_API_KEY: 'test-groq-secret' },
      mockFetch
    );

    expect(res.statusCode).toBe(200);
    expect(res.getJson()).toEqual(groqResult);
    expect(res.getRaw()).not.toContain('test-groq-secret');
    expect(mockFetch).toHaveBeenCalledWith(
      'https://api.groq.com/openai/v1/chat/completions',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-groq-secret',
        }),
      })
    );
  });

  it('returns empty matches immediately when findTeammates has no students', async () => {
    const mockFetch = vi.fn();
    const res = createMockRes();
    await handleGroqRequest(
      {
        method: 'POST',
        headers: {},
        body: { action: 'findTeammates', payload: { projectIdea: 'Study app', students: [] } },
      },
      res,
      { GROQ_API_KEY: 'test-secret' },
      mockFetch
    );
    expect(res.statusCode).toBe(200);
    expect(res.getJson()).toEqual({ matches: [] });
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('falls back to secondary model if primary model returns 404', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 404 })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ choices: [{ message: { content: '{"tips":["One","Two","Three"]}' } }] }),
      });

    const res = createMockRes();
    await handleGroqRequest(
      {
        method: 'POST',
        headers: {},
        body: { action: 'getStudyTips', payload: { semester: 2 } },
      },
      res,
      { GROQ_API_KEY: 'test-secret' },
      mockFetch
    );

    expect(res.statusCode).toBe(200);
    expect(res.getJson()).toEqual({ tips: ['One', 'Two', 'Three'] });
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('enforces per-IP rate limiting after 30 requests per minute', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ choices: [{ message: { content: '{"tips":["A","B","C"]}' } }] }),
    });

    for (let i = 0; i < 30; i += 1) {
      const res = createMockRes();
      await handleGroqRequest(
        {
          method: 'POST',
          headers: { 'x-forwarded-for': '203.0.113.5' },
          body: { action: 'getStudyTips', payload: { semester: 3 } },
        },
        res,
        { GROQ_API_KEY: 'test-secret' },
        mockFetch
      );
      expect(res.statusCode).toBe(200);
    }

    const blockedRes = createMockRes();
    await handleGroqRequest(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.5' },
        body: { action: 'getStudyTips', payload: { semester: 3 } },
      },
      blockedRes,
      { GROQ_API_KEY: 'test-secret' },
      mockFetch
    );
    expect(blockedRes.statusCode).toBe(429);
  });
});

describe('src/services/groq frontend proxy client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls /api/groq without sending photo or secret keys', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ roles: [{ title: 'SWE', reason: 'Good' }], skillGaps: ['Go'] }),
    });

    const data = await predictCareer({
      name: 'Riya',
      branch: 'CSE',
      semester: 4,
      cgpa: 9.0,
      photo: 'data:image/png;base64,HUGE_IMAGE_DATA',
      skills: [{ name: 'JS', level: 90 }],
    });

    expect(data.roles[0].title).toBe('SWE');
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe('/api/groq');
    const parsedBody = JSON.parse(init.body);
    expect(parsedBody.action).toBe('predictCareer');
    expect(parsedBody.payload.student.photo).toBeUndefined();
    expect(JSON.stringify(init)).not.toContain('gsk_');
  });

  it('forwards findTeammates and getStudyTips cleanly and surfaces server errors', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ matches: [{ id: '1', name: 'Aarav', reason: 'React' }] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ tips: ['Revise daily'] }),
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: 'Groq proxy failure' }),
      });

    const matches = await findTeammates('Campus app', [
      { id: '1', name: 'Aarav', branch: 'CSE', cgpa: 8.5, skills: [{ name: 'React' }] },
    ]);
    expect(matches.matches).toHaveLength(1);

    const tips = await getStudyTips({
      semester: 3,
      weakSubjects: [{ name: 'DBMS', total: 48 }],
      lowAttendance: [{ name: 'OS', attendance: 68 }],
    });
    expect(tips.tips).toEqual(['Revise daily']);

    await expect(getStudyTips({ semester: 3 })).rejects.toThrow('Groq proxy failure');
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });
});
