/*
 * Helper functions to compute dashboard statistics from a student array.
 * Course concept: JavaScript arrays, loops, objects, ES6 modules.
 */
export function computeDashboardStats(studentList) {
  if (!studentList || studentList.length === 0) {
    return {
      totalStudents: 0,
      averageCgpa: '0.00',
      topStudent: null,
      branchCount: 0,
    };
  }

  let cgpaSum = 0;
  let topStudent = studentList[0];
  const branches = [];

  for (let i = 0; i < studentList.length; i += 1) {
    const current = studentList[i];
    cgpaSum += Number(current.cgpa) || 0;

    if (Number(current.cgpa) > Number(topStudent.cgpa)) {
      topStudent = current;
    }

    if (current.branch && !branches.includes(current.branch)) {
      branches.push(current.branch);
    }
  }

  const averageCgpa = (cgpaSum / studentList.length).toFixed(2);

  return {
    totalStudents: studentList.length,
    averageCgpa,
    topStudent,
    branchCount: branches.length,
  };
}
