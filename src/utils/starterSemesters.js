/*
 * Shared semester subject templates and starter record builder for new student signups.
 * Course concept: Pure functions, data synthesis aligned with student CGPA and attendance.
 */
import { calculateSgpa } from './semesterStats.js';

export const SEMESTER_SUBJECT_TEMPLATES = {
  1: [
    ['24CSE0101', 'Problem Solving with C', 5],
    ['24MAT0101', 'Engineering Mathematics-I', 5],
    ['24PHY0101', 'Applied Physics', 5],
    ['24ENG0101', 'Technical Communication', 5],
  ],
  2: [
    ['24CSE0102', 'Data Structures', 5],
    ['24MAT0102', 'Discrete Mathematics', 5],
    ['24CSE0103', 'Digital Logic Design', 5],
    ['24CSE0104', 'Python Programming', 5],
  ],
  3: [
    ['25CSE0202', 'Programming in Java', 5],
    ['25CSE0203', 'Front End Engineering-II', 5],
    ['25CSE0204', 'Statistics and Data Engineering', 5],
    ['25CSE0205', 'Operating Systems', 5],
  ],
  4: [
    ['25CSE0210', 'Database Management Systems', 5],
    ['25CSE0211', 'Computer Networks', 5],
    ['25CSE0212', 'Design and Analysis of Algorithms', 5],
    ['25CSE0213', 'Software Engineering', 5],
  ],
  5: [
    ['25CSE0301', 'Compiler Design', 5],
    ['25CSE0302', 'Machine Learning', 5],
    ['25CSE0303', 'Cloud Computing', 5],
    ['25CSE0304', 'Web Security', 5],
  ],
  6: [
    ['25CSE0310', 'Distributed Systems', 5],
    ['25CSE0311', 'Deep Learning', 5],
    ['25CSE0312', 'System Design', 5],
    ['25CSE0313', 'Capstone Seminar', 5],
  ],
  7: [
    ['25CSE0401', 'Information Retrieval', 5],
    ['25CSE0402', 'Mobile Architecture', 5],
    ['25CSE0403', 'DevOps Engineering', 5],
    ['25CSE0404', 'Project Phase-I', 5],
  ],
  8: [
    ['25CSE0410', 'Industrial Training', 10],
    ['25CSE0411', 'Capstone Project', 10],
  ],
};

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function estimateMarksFromCgpa(cgpa, offset) {
  const num = Number(cgpa) || 0;
  if (num <= 0) return { internal: 30, external: null };
  const baseTotal = clamp(Math.round(num * 9 + 4) + offset, 35, 98);
  const internal = clamp(Math.round(baseTotal * 0.4), 10, 40);
  const external = clamp(baseTotal - internal, 0, 60);
  return { internal, external };
}

export function buildStarterSemesters({ studentId = '', semester = 1, cgpa = 8, attendance = 85 }) {
  const maxSem = clamp(parseInt(semester, 10) || 1, 1, 8);
  const baseAtt = clamp(Number(attendance) || 85, 0, 100);
  const records = [];
  const offsets = [2, -1, 1, -2];

  for (let sem = 1; sem <= maxSem; sem += 1) {
    const templates = SEMESTER_SUBJECT_TEMPLATES[sem] || SEMESTER_SUBJECT_TEMPLATES[3];
    const isCurrent = sem === maxSem;
    const subjects = templates.map((tpl, idx) => {
      const att = clamp(baseAtt + (idx % 2 === 0 ? 1 : -1), 0, 100);
      if (isCurrent && idx >= 1 && templates.length > 2 && idx % 2 === 1) {
        return {
          code: tpl[0],
          name: tpl[1],
          credits: tpl[2],
          internal: clamp(Math.round((Number(cgpa) || 7.5) * 3.8), 18, 39),
          external: null,
          attendance: att,
        };
      }
      const marks = estimateMarksFromCgpa(cgpa, offsets[idx % offsets.length]);
      return {
        code: tpl[0],
        name: tpl[1],
        credits: tpl[2],
        internal: marks.internal,
        external: isCurrent && Number(cgpa) <= 0 ? null : marks.external,
        attendance: att,
      };
    });

    const avgAtt = Math.round(
      (subjects.reduce((acc, s) => acc + s.attendance, 0) / subjects.length) * 10
    ) / 10;

    records.push({
      id: studentId ? `sem-${studentId}-${sem}` : `sem-starter-${sem}`,
      student_id: studentId,
      semester: sem,
      sgpa: calculateSgpa(subjects),
      attendance: avgAtt,
      subjects,
    });
  }

  return records;
}
