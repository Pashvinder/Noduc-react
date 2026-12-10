/*
 * Unit tests for Nodus Wrapped slide builder: ordering, skipping, ties, and journey mode.
 * Course concept: Pure function unit testing with Vitest.
 */
import { describe, it, expect } from 'vitest';
import { buildWrapSlides } from '../utils/wrapSlides.js';

const baseStudent = {
  id: '1',
  name: 'Aarav Sharma',
  cgpa: 9.0,
  projects: 4,
  internships: 1,
  skills: [{ name: 'React', level: 90 }, { name: 'Node.js', level: 82 }],
};

const baseRecords = [
  {
    semester: 1,
    sgpa: 8.2,
    attendance: 88,
    subjects: [
      { code: 'CS101', name: 'C Programming', credits: 4, internal: 34, external: 50, attendance: 88 },
      { code: 'MA101', name: 'Math I', credits: 4, internal: 32, external: 46, attendance: 88 },
    ],
  },
  {
    semester: 2,
    sgpa: 9.0,
    attendance: 92,
    subjects: [
      { code: 'CS201', name: 'Algorithms', credits: 5, internal: 37, external: 55, attendance: 94 },
      { code: 'CS202', name: 'Databases', credits: 4, internal: 33, external: 47, attendance: 90 },
      { code: 'HS201', name: 'Ethics', credits: 2, internal: 30, external: 40, attendance: 92 },
    ],
  },
];

describe('buildWrapSlides', () => {
  it('builds full semester slide order with alternating palettes', () => {
    const slides = buildWrapSlides({
      student: baseStudent,
      records: baseRecords,
      mode: 'semester',
      sem: 2,
      classStats: { avg_sgpa: 8.1, student_count: 12, percentile_band: 'Top 10%' },
    });
    expect(slides.map((s) => s.type)).toEqual([
      'intro', 'numbers', 'sgpa', 'top-subject', 'room-to-grow',
      'attendance', 'marks-race', 'skills-builds', 'class-standing', 'persona', 'outro',
    ]);
    for (let i = 1; i < slides.length; i += 1) {
      expect(slides[i].palette).not.toBe(slides[i - 1].palette);
    }
    expect(slides[slides.length - 1].durationMs).toBe(0);
    expect(slides[slides.length - 1].data.musicTitle).toBe('Bandeya Rey Bandeya');
  });

  it('skips class standing when classStats is null or below MIN_CLASS_SIZE', () => {
    const noStats = buildWrapSlides({ student: baseStudent, records: baseRecords, mode: 'semester', sem: 2, classStats: null });
    const small = buildWrapSlides({ student: baseStudent, records: baseRecords, mode: 'semester', sem: 2, classStats: { avg_sgpa: 8.0, student_count: 4 } });
    expect(noStats.some((s) => s.type === 'class-standing')).toBe(false);
    expect(small.some((s) => s.type === 'class-standing')).toBe(false);
  });

  it('skips attendance and grade slides when missing or pending', () => {
    const pendingRecords = [{ semester: 1, sgpa: null, attendance: null, subjects: [{ code: 'C1', name: 'Intro', credits: 4, internal: 30, external: null }] }];
    const slides = buildWrapSlides({
      student: { ...baseStudent, skills: [], projects: 0, internships: 0 },
      records: pendingRecords,
      mode: 'semester',
      sem: 1,
    });
    const types = slides.map((s) => s.type);
    expect(types).not.toContain('attendance');
    expect(types).not.toContain('sgpa');
    expect(types).not.toContain('top-subject');
    expect(types).not.toContain('marks-race');
    expect(types).not.toContain('skills-builds');
    expect(slides[0].data.isPreview).toBe(true);
  });

  it('hides trend slides in journey mode with one semester and shows note', () => {
    const slides = buildWrapSlides({ student: baseStudent, records: [baseRecords[0]], mode: 'journey' });
    const types = slides.map((s) => s.type);
    expect(types).not.toContain('sgpa-trend');
    expect(types).not.toContain('sem-extremes');
    expect(slides.find((s) => s.type === 'journey-semesters').data.note).toBe('More semesters, more story.');
  });

  it('breaks best and weakest subject ties by higher credits then alphabetical', () => {
    const tiedRecord = [
      {
        semester: 1,
        sgpa: 8.5,
        attendance: 85,
        subjects: [
          { code: 'A1', name: 'Beta Lab', credits: 3, internal: 35, external: 55, attendance: 85 },
          { code: 'A2', name: 'Zeta Core', credits: 5, internal: 35, external: 55, attendance: 85 },
          { code: 'A3', name: 'Alpha Core', credits: 5, internal: 35, external: 55, attendance: 85 },
          { code: 'W1', name: 'Delta Low', credits: 3, internal: 25, external: 35, attendance: 85 },
          { code: 'W2', name: 'Gamma Low', credits: 4, internal: 25, external: 35, attendance: 85 },
        ],
      },
    ];
    const slides = buildWrapSlides({ student: baseStudent, records: tiedRecord, mode: 'semester', sem: 1 });
    expect(slides.find((s) => s.type === 'top-subject').data.name).toBe('Alpha Core');
    expect(slides.find((s) => s.type === 'room-to-grow').data.name).toBe('Gamma Low');
  });
});
