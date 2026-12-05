/*
 * Computes earned badges for a student dynamically from their profile data.
 * Course concept: Pure functions, array .some(), derived data.
 */
export function calculateBadges(student) {
  const earned = [];

  if (!student) {
    return earned;
  }

  if (Number(student.cgpa) >= 9) {
    earned.push({ id: 'top-performer', label: 'Top Performer', tone: 'success' });
  }

  if (student.mood === 'On Fire') {
    earned.push({ id: 'on-fire', label: 'On Fire', tone: 'warning' });
  }

  const timelineList = Array.isArray(student.timeline) ? student.timeline : [];
  const hasHackathon = timelineList.some((entry) =>
    String(entry.title || '').toLowerCase().includes('hackathon')
  );

  if (hasHackathon) {
    earned.push({ id: 'hackathon-winner', label: 'Hackathon Winner', tone: 'primary' });
  }

  return earned;
}
