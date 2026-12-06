/*
 * Shared pure helper functions for Nodus Wrapped semester and journey slide builders.
 * Course concept: Pure utility functions, deterministic tie-breaking, palette rotation.
 */
import { ATTENDANCE_MIN, GRADE_BANDS } from './gradeScale.js';
import { getSubjectResult, averageAttendance } from './semesterStats.js';

export function getFirstName(name) {
  const parts = String(name || '').trim().split(/\s+/);
  return parts[0] || 'Student';
}

export function rankSubjects(subjects = []) {
  const scored = [];
  for (let i = 0; i < subjects.length; i += 1) {
    const res = getSubjectResult(subjects[i]);
    if (res.total !== null) {
      scored.push({ ...subjects[i], ...res, credits: Number(subjects[i].credits) || 0 });
    }
  }
  const bestList = [...scored].sort(
    (a, b) => b.total - a.total || b.credits - a.credits || String(a.name).localeCompare(String(b.name))
  );
  const weakList = [...scored].sort(
    (a, b) => a.total - b.total || b.credits - a.credits || String(a.name).localeCompare(String(b.name))
  );
  return { best: bestList[0] || null, weak: weakList[0] || null, scoredCount: scored.length };
}

export function getNextTarget(total) {
  const asc = [...GRADE_BANDS].sort((a, b) => a.min - b.min);
  const next = asc.find((band) => band.min > total);
  if (next) return { neededMarks: next.min - total, nextGrade: next.grade };
  return { neededMarks: Math.max(0, 100 - total), nextGrade: '100' };
}

export function getSgpaLine(sgpa, delta) {
  if (delta === null || delta === undefined) {
    return sgpa >= 8.5 ? 'Strong semester finish.' : 'Semester score locked in.';
  }
  if (delta > 0) return 'Up from last semester.';
  if (delta < 0) return 'Slightly below last semester.';
  return 'Matched your previous semester.';
}

export function buildAttendanceData(record, subjects) {
  const validSubj = subjects.filter(
    (s) => s.attendance !== null && s.attendance !== undefined && s.attendance !== '' && !Number.isNaN(Number(s.attendance))
  );
  const hasRecAtt = record.attendance !== null && record.attendance !== undefined && !Number.isNaN(Number(record.attendance));
  if (!hasRecAtt && validSubj.length === 0) return null;

  const overall = hasRecAtt ? Number(record.attendance) : averageAttendance([record]);
  const sortedAtt = [...validSubj].sort(
    (a, b) =>
      Number(b.attendance) - Number(a.attendance) ||
      (Number(b.credits) || 0) - (Number(a.credits) || 0) ||
      String(a.name).localeCompare(String(b.name))
  );
  const bestSubject = sortedAtt[0]
    ? { name: sortedAtt[0].name, attendance: Number(sortedAtt[0].attendance) }
    : null;
  const lowSubjects = validSubj
    .filter((s) => Number(s.attendance) < ATTENDANCE_MIN)
    .map((s) => ({ code: s.code, name: s.name, attendance: Number(s.attendance) }));
  return { overall, bestSubject, lowSubjects, minRequired: ATTENDANCE_MIN };
}

export function buildMarksRaceItems(subjects = []) {
  return subjects
    .map((s) => {
      const res = getSubjectResult(s);
      return {
        code: s.code,
        name: s.name,
        total: res.total,
        grade: res.grade,
        isPending: res.status === 'Pending',
        credits: Number(s.credits) || 0,
      };
    })
    .sort((a, b) => {
      if (a.isPending !== b.isPending) return a.isPending ? 1 : -1;
      return (b.total ?? -1) - (a.total ?? -1) || b.credits - a.credits || String(a.name).localeCompare(String(b.name));
    });
}

export function buildSkillsData(student, isJourney = false) {
  const skills = Array.isArray(student.skills)
    ? [...student.skills].sort((a, b) => Number(b.level) - Number(a.level))
    : [];
  const projects = Number(student.projects) || 0;
  const internships = Number(student.internships) || 0;
  if (skills.length === 0 && projects === 0 && internships === 0) return null;
  return {
    skillsCount: skills.length,
    topSkills: skills.slice(0, 3),
    projects,
    internships,
    milestonesCount: Array.isArray(student.timeline) ? student.timeline.length : 0,
    isJourney,
  };
}

export function withPalettes(slides) {
  return slides.map((slide, idx) => {
    const palette = (idx % 6) + 1;
    if (slide.type === 'outro') {
      return { ...slide, palette, data: { ...slide.data, palette } };
    }
    return { ...slide, palette };
  });
}
