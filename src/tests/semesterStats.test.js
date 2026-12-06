/*
 * Unit tests for grade mapping, SGPA/CGPA calculations, goal planner, and alerts.
 * Course concept: Pure function unit testing with Vitest.
 */
import { describe, it, expect } from 'vitest';
import { getGradeFromMarks } from '../utils/gradeScale.js';
import {
  getSubjectResult,
  calculateSgpa,
  calculateCgpa,
  countBacklogs,
  totalCredits,
  compareWithPrevious,
  requiredSgpa,
} from '../utils/semesterStats.js';
import { getAlerts, bestAndWeakSubjects } from '../utils/semesterAlerts.js';

describe('gradeScale and semesterStats', () => {
  it('maps total marks to grades and points correctly', () => {
    expect(getGradeFromMarks(95)).toEqual({ grade: 'O', points: 10 });
    expect(getGradeFromMarks(82)).toEqual({ grade: 'A+', points: 9 });
    expect(getGradeFromMarks(71)).toEqual({ grade: 'A', points: 8 });
    expect(getGradeFromMarks(63)).toEqual({ grade: 'B+', points: 7 });
    expect(getGradeFromMarks(55)).toEqual({ grade: 'B', points: 6 });
    expect(getGradeFromMarks(42)).toEqual({ grade: 'C', points: 5 });
    expect(getGradeFromMarks(35)).toEqual({ grade: 'F', points: 0 });
  });

  it('computes SGPA excluding pending subjects and weighted CGPA', () => {
    const sem1 = {
      semester: 1,
      attendance: 88,
      subjects: [
        { code: 'CS101', name: 'C', credits: 4, internal: 36, external: 55, attendance: 90 },
        { code: 'MA101', name: 'Math', credits: 4, internal: 32, external: 48, attendance: 86 },
      ],
    };
    const sem2 = {
      semester: 2,
      attendance: 82,
      subjects: [
        { code: 'CS201', name: 'DSA', credits: 2, internal: 28, external: 42, attendance: 85 },
        { code: 'CS202', name: 'Java', credits: 4, internal: 30, external: null, attendance: 80 },
      ],
    };

    expect(getSubjectResult(sem2.subjects[1])).toEqual({
      total: null, grade: 'Pending', points: null, status: 'Pending',
    });
    expect(calculateSgpa(sem1.subjects)).toBe(9.5);
    expect(calculateSgpa(sem2.subjects)).toBe(8);
    expect(calculateCgpa([sem1, sem2])).toBe(9.2);
    expect(totalCredits([sem1, sem2])).toBe(10);
    expect(compareWithPrevious([sem1, sem2], 2)).toBe(-1.5);
  });

  it('counts backlogs and computes reachable vs unreachable requiredSgpa', () => {
    const records = [
      {
        semester: 1,
        attendance: 72,
        subjects: [
          { code: 'S1', name: 'Sub1', credits: 10, internal: 15, external: 18, attendance: 70 },
          { code: 'S2', name: 'Sub2', credits: 10, internal: 30, external: 45, attendance: 80 },
        ],
      },
    ];
    expect(countBacklogs(records)).toBe(1);
    expect(requiredSgpa({ targetCgpa: 6.0, records, remainingSemesters: 1, creditsPerSemester: 20 })).toBe(8);
    expect(requiredSgpa({ targetCgpa: 9.5, records, remainingSemesters: 1, creditsPerSemester: 20 })).toBe('Not reachable');
  });

  it('builds rule-based alerts for low attendance, SGPA drop, backlog, and pending marks', () => {
    const records = [
      {
        semester: 1,
        sgpa: 9.0,
        subjects: [{ code: 'A', name: 'Math', credits: 4, internal: 35, external: 55, attendance: 85 }],
      },
      {
        semester: 2,
        sgpa: 7.0,
        subjects: [
          { code: 'B', name: 'OS', credits: 4, internal: 12, external: 20, attendance: 68 },
          { code: 'C', name: 'Java', credits: 4, internal: 30, external: null, attendance: 88 },
        ],
      },
    ];
    const alerts = getAlerts(records);
    expect(alerts.some((a) => a.title === 'Low attendance')).toBe(true);
    expect(alerts.some((a) => a.title === 'Backlog alert')).toBe(true);
    expect(alerts.some((a) => a.title === 'Pending marks')).toBe(true);
    expect(alerts.some((a) => a.title === 'SGPA drop')).toBe(true);

    const bw = bestAndWeakSubjects(records[0].subjects);
    expect(bw.best[0].code).toBe('A');
  });
});
