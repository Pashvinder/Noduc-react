/*
 * Pure builder for Journey mode (/me/wrapped/all) slides across all student semesters.
 * Course concept: Pure data transformation, array aggregation, edge-case guarding.
 */
import { getSubjectResult, calculateSgpa, calculateCgpa, totalCredits } from './semesterStats.js';
import { getAlerts } from './semesterAlerts.js';
import { calculateScore } from './score.js';
import { getJourneyPersona } from './persona.js';
import { getFirstName, buildSkillsData } from './wrapSlideHelpers.js';
import { SLIDE_MS, AUDIO_TITLE, AUDIO_ARTIST, AUDIO_LICENSE } from './wrapConfig.js';

function summarizeJourneySubjects(sorted) {
  let passedCount = 0;
  let pendingCount = 0;
  let totalSubjects = 0;
  const failedCodes = new Set();
  const passedLaterCodes = new Set();

  for (let i = 0; i < sorted.length; i += 1) {
    const subs = Array.isArray(sorted[i].subjects) ? sorted[i].subjects : [];
    for (let j = 0; j < subs.length; j += 1) {
      totalSubjects += 1;
      const res = getSubjectResult(subs[j]);
      const code = String(subs[j].code || subs[j].name || j);
      if (res.status === 'Pending') pendingCount += 1;
      else if (res.grade === 'F') failedCodes.add(code);
      else {
        passedCount += 1;
        if (failedCodes.has(code)) passedLaterCodes.add(code);
      }
    }
  }
  return {
    passedCount,
    clearedBacklogs: passedLaterCodes.size,
    activeBacklogs: Math.max(0, failedCodes.size - passedLaterCodes.size),
    pendingCount,
    totalSubjects,
  };
}

export function buildJourneySlides({ student, records = [], bestSubjectLabel = '—' }) {
  const sorted = [...records].sort((a, b) => Number(a.semester) - Number(b.semester));
  if (sorted.length === 0) return [];

  const firstName = getFirstName(student.name);
  const cgpa = calculateCgpa(sorted) || Number(student.cgpa) || 0;
  const creditsEarned = totalCredits(sorted);
  const hasPending = getAlerts(sorted).some((a) => a.title === 'Pending marks');
  const semSgpas = sorted
    .map((r) => ({
      sem: Number(r.semester),
      label: `Sem ${r.semester}`,
      sgpa: r.sgpa !== null && r.sgpa !== undefined ? Number(r.sgpa) : calculateSgpa(r.subjects),
    }))
    .filter((item) => item.sgpa !== null);

  const isSingleSem = sorted.length <= 1;
  const slides = [
    {
      id: 'intro',
      type: 'intro',
      title: 'Intro',
      durationMs: SLIDE_MS,
      data: {
        label: 'Nodus Wrapped',
        heading: 'Full Journey',
        firstName,
        fullName: student.name,
        photo: student.photo || '',
        isPreview: hasPending,
        mode: 'journey',
        semCount: sorted.length,
      },
    },
    {
      id: 'journey-semesters',
      type: 'journey-semesters',
      title: 'Your semesters',
      durationMs: SLIDE_MS,
      data: {
        semCount: sorted.length,
        totalCredits: creditsEarned,
        note: isSingleSem ? 'More semesters, more story.' : `${sorted.length} semesters completed.`,
      },
    },
  ];

  if (!isSingleSem && semSgpas.length >= 2) {
    slides.push({ id: 'sgpa-trend', type: 'sgpa-trend', title: 'SGPA trend', durationMs: SLIDE_MS, data: { points: semSgpas, cgpa } });
    const best = [...semSgpas].sort((a, b) => b.sgpa - a.sgpa || b.sem - a.sem)[0];
    const weakest = [...semSgpas].sort((a, b) => a.sgpa - b.sgpa || a.sem - b.sem)[0];
    slides.push({ id: 'sem-extremes', type: 'sem-extremes', title: 'Peak and focus semester', durationMs: SLIDE_MS, data: { best, weakest, cgpa } });
  }

  slides.push({ id: 'journey-subjects', type: 'journey-subjects', title: 'Subjects and backlogs', durationMs: SLIDE_MS, data: summarizeJourneySubjects(sorted) });

  const skillsData = buildSkillsData(student, true);
  if (skillsData) slides.push({ id: 'skills-builds', type: 'skills-builds', title: 'Skills and builds', durationMs: SLIDE_MS, data: skillsData });

  const persona = getJourneyPersona({ sgpas: semSgpas.map((p) => p.sgpa), semCount: sorted.length, cgpa });
  slides.push({ id: 'persona', type: 'persona', title: 'Your persona', durationMs: SLIDE_MS, data: persona });
  slides.push({
    id: 'outro',
    type: 'outro',
    title: 'Summary',
    durationMs: 0,
    data: {
      name: student.name,
      firstName,
      photo: student.photo || '',
      semLabel: 'All Semesters',
      sem: 'all',
      mode: 'journey',
      sgpa: cgpa,
      cgpa,
      bestSubject: bestSubjectLabel,
      personaTitle: persona.title,
      nodusScore: calculateScore({ ...student, cgpa }),
      musicTitle: AUDIO_TITLE,
      musicArtist: AUDIO_ARTIST,
      musicLicense: AUDIO_LICENSE,
      isPreview: hasPending,
    },
  });
  return slides;
}
