/*
 * Parses CSV text into an array of validated student objects.
 * Course concept: String parsing, JSON conversion, FileReader integration.
 */
import { validateStudent } from './validators.js';
import { getSubjectResult } from './semesterStats.js';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildSubjectsCsv(student, records = []) {
  const headers = [
    'RollNo', 'Name', 'Semester', 'Code', 'Subject', 'Credits',
    'Internal', 'External', 'Total', 'Grade', 'Points', 'Status', 'Attendance',
  ];
  const rows = [headers.join(',')];
  const sorted = [...records].sort((a, b) => Number(a.semester) - Number(b.semester));

  for (let i = 0; i < sorted.length; i += 1) {
    const rec = sorted[i];
    const subjects = Array.isArray(rec.subjects) ? rec.subjects : [];
    for (let j = 0; j < subjects.length; j += 1) {
      const subj = subjects[j];
      const res = getSubjectResult(subj);
      const isPending = res.status === 'Pending';
      rows.push([
        student.rollNo || '',
        student.name || '',
        rec.semester,
        subj.code || '',
        subj.name || '',
        subj.credits ?? '',
        subj.internal ?? '',
        isPending ? 'Pending' : subj.external,
        isPending ? 'Pending' : res.total,
        isPending ? 'Pending' : res.grade,
        isPending ? '' : res.points,
        res.status,
        subj.attendance ?? '',
      ].map(escapeCsvCell).join(','));
    }
  }

  return rows.join('\n');
}

export function downloadCsvFile(filename, csvText) {
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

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
