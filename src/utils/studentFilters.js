/*
 * Helper to filter and sort student lists by search, branch, semester, CGPA, and sort key.
 * Course concept: Pure functions, Array.filter, Array.sort.
 */
export function filterAndSortStudents(
  students,
  { searchQuery, branch, semester, minCgpa, sortBy }
) {
  const query = searchQuery.trim().toLowerCase();
  const minScore = Number(minCgpa);

  const filtered = students.filter((student) => {
    if (query) {
      const matchesName = student.name.toLowerCase().includes(query);
      const matchesRoll = student.rollNo.toLowerCase().includes(query);
      if (!matchesName && !matchesRoll) {
        return false;
      }
    }
    if (branch !== 'ALL' && student.branch !== branch) {
      return false;
    }
    if (semester !== 'ALL' && String(student.semester) !== semester) {
      return false;
    }
    if (Number(student.cgpa) < minScore) {
      return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortBy === 'cgpa-desc') {
      return Number(b.cgpa) - Number(a.cgpa);
    }
    if (sortBy === 'cgpa-asc') {
      return Number(a.cgpa) - Number(b.cgpa);
    }
    if (sortBy === 'name-asc') {
      return a.name.localeCompare(b.name);
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return sorted;
}
