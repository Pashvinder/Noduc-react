/*
 * Grading scale constants and mark-to-grade conversion (10-point scale assumption).
 * Course concept: Exported constants, pure lookup function.
 * Assumption: Internal max 40, external max 60 (100 total); standard 10-point scale.
 */
export const INTERNAL_MAX = 40;
export const EXTERNAL_MAX = 60;
export const TOTAL_MAX = INTERNAL_MAX + EXTERNAL_MAX;
export const ATTENDANCE_MIN = 75;
export const DEFAULT_CREDITS_PER_SEM = 20;

export const GRADE_BANDS = [
  { min: 90, grade: 'O', points: 10 },
  { min: 80, grade: 'A+', points: 9 },
  { min: 70, grade: 'A', points: 8 },
  { min: 60, grade: 'B+', points: 7 },
  { min: 50, grade: 'B', points: 6 },
  { min: 40, grade: 'C', points: 5 },
  { min: 0, grade: 'F', points: 0 },
];

export const GRADE_ORDER = ['O', 'A+', 'A', 'B+', 'B', 'C', 'F'];

export function getGradeFromMarks(total) {
  if (total === null || total === undefined || Number.isNaN(Number(total))) {
    return null;
  }
  const score = Math.max(0, Math.min(TOTAL_MAX, Number(total)));
  for (let i = 0; i < GRADE_BANDS.length; i += 1) {
    if (score >= GRADE_BANDS[i].min) {
      return { grade: GRADE_BANDS[i].grade, points: GRADE_BANDS[i].points };
    }
  }
  return { grade: 'F', points: 0 };
}
