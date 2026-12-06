/*
 * Groq API client using plain fetch for Career Predictor and Teammate Finder.
 * Course concept: Promises, async/await, fetch API, JSON parsing, env variables.
 */
const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.3-70b-versatile';

function getGroqKey() {
  return import.meta.env.VITE_GROQ_KEY || import.meta.env.VITE_GROQ_API_KEY || '';
}

async function askGroqJson(prompt) {
  const apiKey = getGroqKey();
  if (!apiKey) {
    throw new Error('Groq API key is missing. Set VITE_GROQ_KEY in your .env file.');
  }

  const response = await fetch(GROQ_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        { role: 'system', content: 'Respond only with valid JSON.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.4,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq request failed (${response.status}).`);
  }

  const data = await response.json();
  const content = data.choices && data.choices[0] && data.choices[0].message
    ? data.choices[0].message.content
    : '';

  try {
    return JSON.parse(content);
  } catch {
    throw new Error('Groq returned an invalid JSON response.');
  }
}

export async function predictCareer(student) {
  const skillsText = (student.skills || [])
    .map((s) => `${s.name} (${s.level}%)`)
    .join(', ');

  const prompt = `Suggest 3 career roles and 3 skill gaps for this student.
Name: ${student.name}, Branch: ${student.branch}, Semester: ${student.semester}, CGPA: ${student.cgpa}, Projects: ${student.projects || 0}, Internships: ${student.internships || 0}, Skills: ${skillsText || 'None listed'}.
Return JSON: { "roles": [{ "title": "...", "reason": "..." }], "skillGaps": ["...", "...", "..."] }`;

  return askGroqJson(prompt);
}

export async function findTeammates(projectIdea, students) {
  const summaries = students.map((s) => ({
    id: s.id,
    name: s.name,
    branch: s.branch,
    cgpa: s.cgpa,
    internships: s.internships || 0,
    skills: (s.skills || []).map((sk) => sk.name),
  }));

  const prompt = `Pick the top 3 best-matching students for this project idea: "${projectIdea}".
Students: ${JSON.stringify(summaries)}.
Return JSON: { "matches": [{ "id": "...", "name": "...", "reason": "..." }] }`;

  return askGroqJson(prompt);
}

export async function getStudyTips({ semester, weakSubjects = [], lowAttendance = [] }) {
  const weakList = weakSubjects.map((s) => `${s.name} (${s.total ?? 'pending'}/100)`).join(', ');
  const attList = lowAttendance.map((s) => `${s.name} (${s.attendance}%)`).join(', ');
  const prompt = `Give 3 short practical study tips for a semester ${semester} student.
Weak subjects: ${weakList || 'None'}.
Low attendance (<75%): ${attList || 'None'}.
Return JSON: { "tips": ["...", "...", "..."] }`;

  return askGroqJson(prompt);
}
