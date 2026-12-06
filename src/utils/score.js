/*
 * Pure score calculation and winner comparison logic for Battle Mode.
 * Course concept: Pure functions, Math clamping/rounding, exported constants.
 */
export const SCORE_LIMITS = {
  skills: 10,
  projects: 6,
  internships: 3,
  semesters: 8,
};

export function calculateScore(student) {
  if (!student) {
    return 0;
  }

  const cgpa = Math.max(0, Math.min(10, Number(student.cgpa) || 0));
  const skillsCount = Array.isArray(student.skills) ? student.skills.length : 0;
  const projects = Math.max(0, Number(student.projects) || 0);
  const internships = Math.max(0, Number(student.internships) || 0);
  const semester = Math.max(0, Math.min(SCORE_LIMITS.semesters, Number(student.semester) || 0));

  const cgpaPoints = (cgpa / 10) * 4;
  const skillsPoints = Math.min(skillsCount / SCORE_LIMITS.skills, 1) * 2;
  const projectPoints = Math.min(projects / SCORE_LIMITS.projects, 1) * 2;
  const internshipPoints = Math.min(internships / SCORE_LIMITS.internships, 1) * 1.5;
  const semesterPoints = (semester / SCORE_LIMITS.semesters) * 0.5;

  const total = cgpaPoints + skillsPoints + projectPoints + internshipPoints + semesterPoints;
  return Math.round(total * 10) / 10;
}

export function pickBattleWinner(leftStudent, rightStudent) {
  const leftScore = calculateScore(leftStudent);
  const rightScore = calculateScore(rightStudent);

  if (leftScore > rightScore) {
    return { winner: leftStudent, score: leftScore, isTie: false };
  }
  if (rightScore > leftScore) {
    return { winner: rightStudent, score: rightScore, isTie: false };
  }

  const leftCgpa = Number(leftStudent.cgpa) || 0;
  const rightCgpa = Number(rightStudent.cgpa) || 0;
  if (leftCgpa > rightCgpa) {
    return { winner: leftStudent, score: leftScore, isTie: false };
  }
  if (rightCgpa > leftCgpa) {
    return { winner: rightStudent, score: rightScore, isTie: false };
  }

  return { winner: null, score: leftScore, isTie: true };
}
