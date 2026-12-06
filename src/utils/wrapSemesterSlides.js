/*
 * Pure builder for single-semester Nodus Wrapped slide decks.
 * Course concept: Pure data composition, conditional slide inclusion, score reuse.
 */
import { getSubjectResult, calculateSgpa, calculateCgpa, compareWithPrevious, totalCredits, countBacklogs } from './semesterStats.js';
import { getAlerts } from './semesterAlerts.js';
import { calculateScore } from './score.js';
import { getSemesterPersona } from './persona.js';
import {
  getFirstName,
  rankSubjects,
  getNextTarget,
  getSgpaLine,
  buildAttendanceData,
  buildMarksRaceItems,
  buildSkillsData,
} from './wrapSlideHelpers.js';
import { SLIDE_MS, AUDIO_TITLE, AUDIO_ARTIST, AUDIO_LICENSE, MIN_CLASS_SIZE } from './wrapConfig.js';

export function buildSemesterSlides({ student, records = [], sem = 1, classStats = null }) {
  const semNum = Number(sem);
  const record = records.find((r) => Number(r.semester) === semNum);
  if (!record) return [];

  const subjects = Array.isArray(record.subjects) ? record.subjects : [];
  const firstName = getFirstName(student.name);
  const pendingCount = subjects.filter((s) => getSubjectResult(s).status === 'Pending').length;
  const isPreview = pendingCount > 0 || getAlerts([record]).some((a) => a.title === 'Pending marks');
  const sgpa = record.sgpa !== null && record.sgpa !== undefined ? Number(record.sgpa) : calculateSgpa(subjects);
  const enrolledCredits = subjects.reduce((sum, s) => sum + (Number(s.credits) || 0), 0);
  const credits = totalCredits([record]) || enrolledCredits;
  const { best, weak, scoredCount } = rankSubjects(subjects);

  const slides = [
    {
      id: 'intro',
      type: 'intro',
      title: 'Intro',
      durationMs: SLIDE_MS,
      data: { label: 'Nodus Wrapped', heading: `Sem ${semNum}`, firstName, fullName: student.name, photo: student.photo || '', isPreview, mode: 'semester', sem: semNum },
    },
  ];

  if (subjects.length > 0) {
    slides.push({
      id: 'numbers',
      type: 'numbers',
      title: 'By the numbers',
      durationMs: SLIDE_MS,
      data: { subjectCount: subjects.length, credits, pendingCount, line: `${subjects.length} subjects. ${credits} credits.` },
    });
  }

  const delta = compareWithPrevious(records, semNum);
  if (sgpa !== null) {
    slides.push({ id: 'sgpa', type: 'sgpa', title: 'Your SGPA', durationMs: SLIDE_MS, data: { sgpa, delta, line: getSgpaLine(sgpa, delta), sem: semNum } });
  }

  if (best) {
    slides.push({
      id: 'top-subject',
      type: 'top-subject',
      title: 'Top subject',
      durationMs: SLIDE_MS,
      data: { code: best.code, name: best.name, total: best.total, grade: best.grade, credits: best.credits, line: 'Your best one.' },
    });
  }

  if (weak && scoredCount >= 2) {
    const target = getNextTarget(weak.total);
    slides.push({
      id: 'room-to-grow',
      type: 'room-to-grow',
      title: 'Room to grow',
      durationMs: SLIDE_MS,
      data: { code: weak.code, name: weak.name, total: weak.total, grade: weak.grade, neededMarks: target.neededMarks, nextGrade: target.nextGrade, line: 'Next target.' },
    });
  }

  const attData = buildAttendanceData(record, subjects);
  if (attData) slides.push({ id: 'attendance', type: 'attendance', title: 'Attendance', durationMs: SLIDE_MS, data: attData });
  if (scoredCount > 0) slides.push({ id: 'marks-race', type: 'marks-race', title: 'Marks race', durationMs: SLIDE_MS, data: { items: buildMarksRaceItems(subjects) } });

  const skillsData = buildSkillsData(student, false);
  if (skillsData) slides.push({ id: 'skills-builds', type: 'skills-builds', title: 'Skills and builds', durationMs: SLIDE_MS, data: skillsData });

  if (classStats && Number(classStats.student_count) >= MIN_CLASS_SIZE && sgpa !== null) {
    slides.push({
      id: 'class-standing',
      type: 'class-standing',
      title: 'Class standing',
      durationMs: SLIDE_MS,
      data: { band: classStats.percentile_band || 'Cohort', classAvgSgpa: Number(classStats.avg_sgpa), ownSgpa: sgpa, studentCount: Number(classStats.student_count) },
    });
  }

  const persona = getSemesterPersona({
    sem: semNum,
    sgpa,
    sgpaDelta: delta,
    attendance: attData ? attData.overall : null,
    backlogs: countBacklogs([record]),
    projects: Number(student.projects) || 0,
    skillsCount: Array.isArray(student.skills) ? student.skills.length : 0,
    subjectsCount: subjects.length,
    credits,
  });
  slides.push({ id: 'persona', type: 'persona', title: 'Your persona', durationMs: SLIDE_MS, data: persona });

  const cgpa = calculateCgpa(records) || Number(student.cgpa) || 0;
  slides.push({
    id: 'outro',
    type: 'outro',
    title: 'Summary',
    durationMs: 0,
    data: {
      name: student.name,
      firstName,
      photo: student.photo || '',
      semLabel: `Sem ${semNum}`,
      sem: semNum,
      mode: 'semester',
      sgpa,
      cgpa,
      bestSubject: best ? `${best.name} (${best.total}/100)` : 'Pending',
      personaTitle: persona.title,
      nodusScore: calculateScore({ ...student, cgpa }),
      musicTitle: AUDIO_TITLE,
      musicArtist: AUDIO_ARTIST,
      musicLicense: AUDIO_LICENSE,
      isPreview: pendingCount > 0,
    },
  });
  return slides;
}
