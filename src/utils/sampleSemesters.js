/*
 * Realistic sample semester records for 8 students across semesters 1 to 6.
 * Course concept: Structured dataset builder, academic marks and pending state modeling.
 */
import { calculateSgpa } from './semesterStats.js';

const SUBJECT_SETS = {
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
};

function makeSem(studentId, semester, scores) {
  const templates = SUBJECT_SETS[semester] || SUBJECT_SETS[1];
  const subjects = templates.map((tpl, idx) => {
    const [internal, external, attendance] = scores[idx];
    return {
      code: tpl[0],
      name: tpl[1],
      credits: tpl[2],
      internal,
      external,
      attendance,
    };
  });
  const avgAtt = Math.round(
    (subjects.reduce((acc, s) => acc + s.attendance, 0) / subjects.length) * 10
  ) / 10;
  return {
    id: `sem-${studentId}-${semester}`,
    student_id: studentId,
    semester,
    sgpa: calculateSgpa(subjects),
    attendance: avgAtt,
    subjects,
  };
}

const sampleSemesters = [
  makeSem('1', 1, [[36, 54, 92], [35, 52, 88], [34, 50, 90], [37, 55, 94]]),
  makeSem('1', 2, [[37, 55, 90], [34, 51, 86], [36, 53, 89], [38, 54, 93]]),
  makeSem('1', 3, [[36, 53, 90], [37, null, 88], [29, null, 72], [34, 48, 84]]),

  makeSem('2', 1, [[38, 56, 95], [37, 54, 94], [36, 55, 92], [38, 56, 96]]),
  makeSem('2', 2, [[38, 57, 96], [36, 54, 93], [37, 55, 94], [39, 55, 97]]),
  makeSem('2', 3, [[37, 54, 94], [38, null, 95], [36, null, 92], [37, 53, 91]]),

  makeSem('3', 1, [[31, 46, 84], [29, 44, 80], [32, 47, 86], [30, 45, 82]]),
  makeSem('3', 2, [[30, 45, 81], [32, 46, 85], [31, 44, 83], [33, 47, 84]]),
  makeSem('3', 3, [[31, 45, 82], [33, 46, 84], [30, 44, 80], [32, 46, 83]]),
  makeSem('3', 4, [[32, 47, 85], [31, 45, 82], [33, 48, 86], [34, 46, 84]]),
  makeSem('3', 5, [[33, 46, 86], [31, null, 81], [32, 45, 83], [34, null, 85]]),

  makeSem('4', 1, [[34, 50, 88], [33, 48, 86], [35, 51, 89], [36, 52, 90]]),
  makeSem('4', 2, [[35, 51, 90], [32, 49, 85], [34, 52, 88], [36, 50, 91]]),
  makeSem('4', 3, [[33, 48, 86], [36, null, 90], [31, null, 84], [34, 49, 87]]),

  makeSem('5', 1, [[32, 48, 82], [31, 46, 80], [30, 47, 79], [33, 49, 84]]),
  makeSem('5', 2, [[14, 18, 68], [26, 38, 72], [29, 41, 78], [28, 42, 76]]),
  makeSem('5', 3, [[29, 43, 79], [31, 44, 82], [28, 41, 77], [30, 42, 80]]),
  makeSem('5', 4, [[30, null, 80], [28, null, 74], [31, 44, 81], [32, 45, 83]]),

  makeSem('6', 1, [[36, 53, 91], [35, 52, 90], [36, 54, 92], [37, 54, 93]]),
  makeSem('6', 2, [[37, 54, 93], [35, 51, 89], [36, 53, 91], [38, 53, 94]]),
  makeSem('6', 3, [[36, 52, 90], [37, 54, 92], [35, 51, 88], [36, 53, 91]]),
  makeSem('6', 4, [[37, 54, 92], [36, 52, 90], [35, 51, 89], [37, 53, 93]]),
  makeSem('6', 5, [[36, 53, 91], [37, 55, 94], [35, 52, 90], [36, 54, 92]]),
  makeSem('6', 6, [[37, null, 93], [36, 54, 92], [35, null, 90], [38, 53, 94]]),

  makeSem('7', 1, [[30, 45, 78], [29, 43, 76], [31, 44, 80], [32, 46, 82]]),
  makeSem('7', 2, [[28, null, 71], [31, 45, 79], [29, null, 76], [30, 44, 78]]),

  makeSem('8', 1, [[34, 49, 86], [33, 48, 84], [35, 50, 88], [34, 49, 85]]),
  makeSem('8', 2, [[35, 50, 88], [34, 49, 86], [33, 48, 85], [36, 51, 89]]),
  makeSem('8', 3, [[34, 50, 87], [35, 51, 89], [33, 48, 84], [35, 49, 86]]),
  makeSem('8', 4, [[35, 51, 88], [34, 49, 86], [36, 50, 90], [35, 51, 89]]),
  makeSem('8', 5, [[34, null, 85], [35, 50, 88], [33, null, 84], [36, 51, 87]]),
];

export default sampleSemesters;
