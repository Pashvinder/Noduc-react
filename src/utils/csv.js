/*
 * Parses and builds CSV text for student profiles and multi-student semester mark records.
 * Course concept: RFC-4180 CSV line parsing, FileReader integration, data grouping.
 */
import { validateStudent } from './validators.js';
import { getSubjectResult } from './semesterStats.js';
import { INTERNAL_MAX, EXTERNAL_MAX } from './gradeScale.js';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function splitCsvLine(line) {
  const cells = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function normalizeHeader(header) {
  return String(header || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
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

export function buildSemestersTemplateCsv(students = []) {
  const sampleRoll = students[0] && students[0].rollNo ? students[0].rollNo : '2510990101';
  const secondRoll = students[1] && students[1].rollNo ? students[1].rollNo : sampleRoll;
  const headers = ['RollNo', 'Semester', 'Code', 'Subject', 'Credits', 'Internal', 'External', 'Attendance'];
  const sampleRows = [
    [sampleRoll, 4, '25CSE0210', 'Database Management Systems', 5, 35, 51, 90],
    [sampleRoll, 4, '25CSE0211', 'Computer Networks', 5, 34, 'Pending', 88],
    [secondRoll, 4, '25CSE0210', 'Database Management Systems', 5, 36, 54, 92],
  ];
  return [headers.join(','), ...sampleRows.map((r) => r.map(escapeCsvCell).join(','))].join('\n');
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
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one data row.');
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const imported = [];

  for (let i = 1; i < lines.length; i += 1) {
    const cells = splitCsvLine(lines[i]);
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

export function parseSemestersCsv(csvText, students = []) {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one semester subject row.');
  }

  const headers = splitCsvLine(lines[0]).map(normalizeHeader);
  const hasRoll = headers.some((h) => h === 'rollno' || h === 'roll');
  const hasSem = headers.some((h) => h === 'semester' || h === 'sem');
  const hasCode = headers.some((h) => h === 'code' || h === 'subjectcode');
  const hasSubj = headers.some((h) => h === 'subject' || h === 'subjectname' || h === 'name');

  if (!hasRoll || !hasSem || !hasCode || !hasSubj) {
    throw new Error('CSV headers must include RollNo, Semester, Code, and Subject.');
  }

  const studentByRoll = new Map();
  for (let i = 0; i < students.length; i += 1) {
    const rollKey = String(students[i].rollNo || '').trim().toLowerCase();
    if (rollKey) studentByRoll.set(rollKey, students[i]);
  }

  const grouped = new Map();
  const unmatchedSet = new Set();
  let skippedRows = 0;
  let totalSubjects = 0;

  for (let i = 1; i < lines.length; i += 1) {
    const cells = splitCsvLine(lines[i]);
    const row = {};
    headers.forEach((header, idx) => {
      row[header] = cells[idx] !== undefined ? cells[idx] : '';
    });

    const rollRaw = String(row.rollno || row.roll || '').trim();
    const semNum = parseInt(row.semester || row.sem, 10);
    const code = String(row.code || row.subjectcode || '').trim();
    const subjectName = String(row.subject || row.subjectname || row.name || '').trim();

    if (!rollRaw || !Number.isInteger(semNum) || semNum < 1 || semNum > 8 || !code || !subjectName) {
      skippedRows += 1;
      continue;
    }

    const student = studentByRoll.get(rollRaw.toLowerCase());
    if (!student) {
      unmatchedSet.add(rollRaw);
      continue;
    }

    const rawExt = String(row.external || row.ext || '').trim().toLowerCase();
    const isPendingExt = !rawExt || rawExt === 'pending' || rawExt === 'null' || rawExt === '-';
    const creditsVal = Number(row.credits || row.cr);
    const internalVal = Number(row.internal || row.int);
    const attVal = Number(row.attendance || row.att);
    const semAttRaw = row.semattendance || row.semesterattendance || row.overallattendance;

    const subject = {
      code,
      name: subjectName,
      credits: Number.isFinite(creditsVal) && creditsVal > 0 ? creditsVal : 4,
      internal: Number.isFinite(internalVal) ? clamp(internalVal, 0, INTERNAL_MAX) : 0,
      external: isPendingExt ? null : clamp(Number(rawExt) || 0, 0, EXTERNAL_MAX),
      attendance: Number.isFinite(attVal) ? clamp(attVal, 0, 100) : 85,
    };

    const groupKey = `${student.id}::${semNum}`;
    if (!grouped.has(groupKey)) {
      grouped.set(groupKey, {
        studentId: student.id,
        studentName: student.name,
        rollNo: student.rollNo,
        semester: semNum,
        attendance: semAttRaw !== undefined && semAttRaw !== '' && !Number.isNaN(Number(semAttRaw))
          ? clamp(Number(semAttRaw), 0, 100)
          : undefined,
        subjects: [],
      });
    }
    const bucket = grouped.get(groupKey);
    const existingIdx = bucket.subjects.findIndex((s) => s.code.toLowerCase() === code.toLowerCase());
    if (existingIdx >= 0) {
      bucket.subjects[existingIdx] = subject;
    } else {
      bucket.subjects.push(subject);
      totalSubjects += 1;
    }
  }

  return {
    entries: Array.from(grouped.values()),
    unmatchedRolls: Array.from(unmatchedSet),
    skippedRows,
    totalSubjects,
  };
}
