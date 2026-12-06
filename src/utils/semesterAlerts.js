/*
 * Rule-based academic alerts, grade distribution, and best/weak subject helpers.
 * Course concept: Pure functions, threshold checks, array sorting/grouping.
 */
import { ATTENDANCE_MIN, GRADE_ORDER } from './gradeScale.js';
import { getSubjectResult, compareWithPrevious } from './semesterStats.js';

export function bestAndWeakSubjects(subjects = []) {
  const scored = [];
  for (let i = 0; i < subjects.length; i += 1) {
    const res = getSubjectResult(subjects[i]);
    if (res.total !== null) {
      scored.push({ ...subjects[i], ...res });
    }
  }
  scored.sort((a, b) => b.total - a.total);
  return {
    best: scored.slice(0, 2),
    weak: scored.slice(-2).reverse(),
  };
}

export function getGradeDistribution(records = []) {
  const counts = {};
  for (let i = 0; i < GRADE_ORDER.length; i += 1) counts[GRADE_ORDER[i]] = 0;
  for (let i = 0; i < records.length; i += 1) {
    const subjects = Array.isArray(records[i].subjects) ? records[i].subjects : [];
    for (let j = 0; j < subjects.length; j += 1) {
      const res = getSubjectResult(subjects[j]);
      if (res.status !== 'Pending' && counts[res.grade] !== undefined) {
        counts[res.grade] += 1;
      }
    }
  }
  return GRADE_ORDER.map((grade) => ({ label: grade, value: counts[grade] }));
}

export function getAlerts(records = []) {
  const alerts = [];
  const sorted = [...records].sort((a, b) => Number(a.semester) - Number(b.semester));
  for (let i = 0; i < sorted.length; i += 1) {
    const rec = sorted[i];
    const subjects = Array.isArray(rec.subjects) ? rec.subjects : [];
    let pendingCount = 0;
    for (let j = 0; j < subjects.length; j += 1) {
      const subj = subjects[j];
      const att = Number(subj.attendance);
      if (!Number.isNaN(att) && att < ATTENDANCE_MIN) {
        alerts.push({
          id: `att-${rec.semester}-${subj.code}`,
          type: 'warning',
          title: 'Low attendance',
          message: `${subj.name} (${att}%) is below 75% needed for final eligibility.`,
        });
      }
      const res = getSubjectResult(subj);
      if (res.grade === 'F') {
        alerts.push({
          id: `backlog-${rec.semester}-${subj.code}`,
          type: 'danger',
          title: 'Backlog alert',
          message: `F grade in ${subj.name} (Sem ${rec.semester}).`,
        });
      }
      if (res.status === 'Pending') pendingCount += 1;
    }
    if (pendingCount > 0) {
      alerts.push({
        id: `pending-${rec.semester}`,
        type: 'info',
        title: 'Pending marks',
        message: `External marks pending for ${pendingCount} subject(s) in Sem ${rec.semester}.`,
      });
    }
    const delta = compareWithPrevious(sorted, rec.semester);
    if (delta !== null && delta <= -0.5) {
      alerts.push({
        id: `drop-${rec.semester}`,
        type: 'warning',
        title: 'SGPA drop',
        message: `Sem ${rec.semester} SGPA dropped by ${Math.abs(delta).toFixed(2)} vs Sem ${rec.semester - 1}.`,
      });
    }
  }
  return alerts;
}
