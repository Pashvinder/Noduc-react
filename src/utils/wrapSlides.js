/*
 * Entry slide-deck builder dispatching semester or journey Nodus Wrapped stories.
 * Course concept: Pure function dispatcher, alternating theme palette assignment.
 */
import { buildJourneySlides } from './wrapJourneySlides.js';
import { buildSemesterSlides } from './wrapSemesterSlides.js';
import { rankSubjects, withPalettes } from './wrapSlideHelpers.js';

export function buildWrapSlides({ student, records = [], mode = 'semester', sem = 1, classStats = null } = {}) {
  if (!student || !Array.isArray(records) || records.length === 0) {
    return [];
  }

  if (mode === 'journey') {
    const allSubs = records.flatMap((r) => r.subjects || []);
    const { best } = rankSubjects(allSubs);
    const label = best ? `${best.name} (${best.total}/100)` : '—';
    return withPalettes(buildJourneySlides({ student, records, bestSubjectLabel: label }));
  }

  return withPalettes(buildSemesterSlides({ student, records, sem, classStats }));
}
