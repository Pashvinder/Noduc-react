/*
 * Unit tests for rule-based Wrapped persona priority and journey classification.
 * Course concept: Pure function unit testing with Vitest.
 */
import { describe, it, expect } from 'vitest';
import { getSemesterPersona, getJourneyPersona } from '../utils/persona.js';

describe('persona rules', () => {
  it('prioritizes The Comeback over The Topper and other rules', () => {
    const res = getSemesterPersona({
      sem: 3,
      sgpa: 9.4,
      sgpaDelta: 0.6,
      attendance: 95,
      backlogs: 0,
      projects: 5,
      skillsCount: 10,
    });
    expect(res.title).toBe('The Comeback');
    expect(res.reason).toContain('0.60');
    expect(res.reason.split(/\s+/).length).toBeLessThanOrEqual(12);
  });

  it('triggers The Consistent when attendance >= 90, no backlogs, and SGPA >= 8', () => {
    const res = getSemesterPersona({
      sem: 2,
      sgpa: 8.5,
      sgpaDelta: 0.2,
      attendance: 92,
      backlogs: 0,
      projects: 5,
      skillsCount: 10,
    });
    expect(res.title).toBe('The Consistent');
    expect(res.reason).toContain('92%');
  });

  it('triggers The Builder, The Collector, The Topper, and default Finisher in priority order', () => {
    expect(getSemesterPersona({ sgpa: 9.3, attendance: 80, projects: 3, skillsCount: 9 }).title).toBe('The Builder');
    expect(getSemesterPersona({ sgpa: 9.3, attendance: 80, projects: 2, skillsCount: 8 }).title).toBe('The Collector');
    expect(getSemesterPersona({ sgpa: 9.1, attendance: 80, projects: 1, skillsCount: 4 }).title).toBe('The Topper');

    const fallback = getSemesterPersona({
      sem: 1,
      sgpa: 7.4,
      attendance: 78,
      projects: 1,
      skillsCount: 2,
      subjectsCount: 4,
      credits: 20,
    });
    expect(fallback.title).toBe('The Finisher');
    expect(fallback.reason).toContain('4 subjects');
    expect(fallback.reason.split(/\s+/).length).toBeLessThanOrEqual(12);
  });

  it('handles journey personas: Climber, Steady One, and Finisher default', () => {
    expect(getJourneyPersona({ sgpas: [7.5, 8.1, 8.9], semCount: 3, cgpa: 8.2 }).title).toBe('The Climber');
    expect(getJourneyPersona({ sgpas: [8.4, 8.1, 8.6], semCount: 3, cgpa: 8.37 }).title).toBe('The Steady One');
    expect(getJourneyPersona({ sgpas: [9.0, 7.8, 8.5], semCount: 3, cgpa: 8.43 }).title).toBe('The Finisher');
    expect(getJourneyPersona({ sgpas: [8.5], semCount: 1, cgpa: 8.5 }).title).toBe('The Finisher');
  });
});
