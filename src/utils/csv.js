/*
 * Parses CSV text into an array of validated student objects.
 * Course concept: String parsing, JSON conversion, FileReader integration.
 */
import { validateStudent } from './validators.js';

export function parseStudentsCsv(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one data row.');
  }

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const imported = [];

  for (let i = 1; i < lines.length; i += 1) {
    const cells = lines[i].split(',').map((c) => c.trim());
    const row = {};
    headers.forEach((header, idx) => {
      row[header] = cells[idx] || '';
    });

    const student = {
      name: row.name || '',
      rollNo: row.rollno || row.roll_no || '',
      email: row.email || '',
      branch: row.branch || 'CSE',
      semester: Number(row.semester) || 1,
      cgpa: Number(row.cgpa) || 0,
      photo: row.photo || '',
      projects: Number(row.projects) || 0,
      internships: Math.max(0, parseInt(row.internships, 10) || 0),
      skills: [],
      timeline: [],
    };

    const errors = validateStudent(student);
    if (Object.keys(errors).length === 0) {
      imported.push(student);
    }
  }

  return imported;
}
