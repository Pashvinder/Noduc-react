/*
 * Pure SGPA, CGPA, credits, attendance, and goal-planner calculations.
 * Course concept: Pure functions, weighted averages, academic formulas.
 */
import { DEFAULT_CREDITS_PER_SEM, getGradeFromMarks } from './gradeScale.js';

export function getSubjectResult(subject) {
  if (!subject || subject.external === null || subject.external === undefined || subject.external === '') {
    return { total: null, grade: 'Pending', points: null, status: 'Pending' };
  }
  const internal = Math.max(0, Number(subject.internal) || 0);
  const external = Math.max(0, Number(subject.external) || 0);
  const total = internal + external;
  const mapped = getGradeFromMarks(total);
  const status = mapped.grade === 'F' ? 'Fail' : 'Pass';
  return { total, grade: mapped.grade, points: mapped.points, status };
}

export function calculateSgpa(subjects = []) {
  let creditSum = 0;
  let weightedSum = 0;
  for (let i = 0; i < subjects.length; i += 1) {
    const res = getSubjectResult(subjects[i]);
    const credits = Number(subjects[i].credits) || 0;
    if (res.status !== 'Pending' && credits > 0) {
      creditSum += credits;
      weightedSum += credits * res.points;
    }
  }
  if (creditSum === 0) return null;
  return Number((weightedSum / creditSum).toFixed(2));
}

export function calculateCgpa(records = []) {
  let creditSum = 0;
  let weightedSum = 0;
  for (let i = 0; i < records.length; i += 1) {
    const subjects = Array.isArray(records[i].subjects) ? records[i].subjects : [];
    for (let j = 0; j < subjects.length; j += 1) {
      const res = getSubjectResult(subjects[j]);
      const credits = Number(subjects[j].credits) || 0;
      if (res.status !== 'Pending' && credits > 0) {
        creditSum += credits;
        weightedSum += credits * res.points;
      }
    }
  }
  if (creditSum === 0) return 0;
  return Number((weightedSum / creditSum).toFixed(2));
}

export function countBacklogs(records = []) {
  let total = 0;
  for (let i = 0; i < records.length; i += 1) {
    const subjects = Array.isArray(records[i].subjects) ? records[i].subjects : [];
    for (let j = 0; j < subjects.length; j += 1) {
      if (getSubjectResult(subjects[j]).grade === 'F') total += 1;
    }
  }
  return total;
}

export function totalCredits(records = []) {
  let sum = 0;
  for (let i = 0; i < records.length; i += 1) {
    const subjects = Array.isArray(records[i].subjects) ? records[i].subjects : [];
    for (let j = 0; j < subjects.length; j += 1) {
      if (getSubjectResult(subjects[j]).status === 'Pass') {
        sum += Number(subjects[j].credits) || 0;
      }
    }
  }
  return sum;
}

export function averageAttendance(records = []) {
  if (!records || records.length === 0) return 0;
  let sum = 0;
  let count = 0;
  for (let i = 0; i < records.length; i += 1) {
    const rec = records[i];
    if (rec.attendance !== null && rec.attendance !== undefined && !Number.isNaN(Number(rec.attendance))) {
      sum += Number(rec.attendance);
      count += 1;
    } else if (Array.isArray(rec.subjects) && rec.subjects.length > 0) {
      for (let j = 0; j < rec.subjects.length; j += 1) {
        if (rec.subjects[j].attendance !== undefined) {
          sum += Number(rec.subjects[j].attendance) || 0;
          count += 1;
        }
      }
    }
  }
  return count === 0 ? 0 : Math.round((sum / count) * 10) / 10;
}

export function compareWithPrevious(records = [], sem) {
  if (sem <= 1) return null;
  const currRec = records.find((r) => Number(r.semester) === Number(sem));
  const prevRec = records.find((r) => Number(r.semester) === Number(sem) - 1);
  if (!currRec || !prevRec) return null;
  const currSgpa = currRec.sgpa !== null && currRec.sgpa !== undefined ? Number(currRec.sgpa) : calculateSgpa(currRec.subjects);
  const prevSgpa = prevRec.sgpa !== null && prevRec.sgpa !== undefined ? Number(prevRec.sgpa) : calculateSgpa(prevRec.subjects);
  if (currSgpa === null || prevSgpa === null) return null;
  return Number((currSgpa - prevSgpa).toFixed(2));
}

export function requiredSgpa({
  targetCgpa,
  records = [],
  remainingSemesters,
  creditsPerSemester = DEFAULT_CREDITS_PER_SEM,
}) {
  if (!remainingSemesters || remainingSemesters <= 0) return 'Not reachable';
  let completedCredits = 0;
  let completedPoints = 0;
  for (let i = 0; i < records.length; i += 1) {
    const subjects = Array.isArray(records[i].subjects) ? records[i].subjects : [];
    for (let j = 0; j < subjects.length; j += 1) {
      const res = getSubjectResult(subjects[j]);
      const credits = Number(subjects[j].credits) || 0;
      if (res.status !== 'Pending' && credits > 0) {
        completedCredits += credits;
        completedPoints += credits * res.points;
      }
    }
  }
  const remCredits = remainingSemesters * creditsPerSemester;
  const neededPoints = Number(targetCgpa) * (completedCredits + remCredits) - completedPoints;
  const needed = neededPoints / remCredits;
  if (needed > 10) return 'Not reachable';
  return Math.max(0, Number(needed.toFixed(2)));
}
