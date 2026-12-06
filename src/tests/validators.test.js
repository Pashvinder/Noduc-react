/*
 * Unit tests for student form validation rules in validators.js.
 * Course concept: Unit testing with Vitest, edge case verification.
 */
import { describe, it, expect } from 'vitest';
import { validateStudent } from '../utils/validators.js';

describe('validateStudent', () => {
  it('returns no errors when photo is omitted and internships is 0 or positive', () => {
    const errors = validateStudent({
      name: 'Aarav Sharma',
      rollNo: '2510990101',
      email: 'aarav@chitkara.edu.in',
      branch: 'CSE',
      semester: 3,
      cgpa: 9.2,
      internships: 0,
    });
    expect(Object.keys(errors)).toHaveLength(0);
  });

  it('rejects negative or non-integer internships', () => {
    const negErrors = validateStudent({
      name: 'Aarav Sharma',
      rollNo: '2510990101',
      email: 'aarav@chitkara.edu.in',
      branch: 'CSE',
      semester: 3,
      cgpa: 9.2,
      internships: -1,
    });
    expect(negErrors.internships).toBeDefined();

    const floatErrors = validateStudent({
      name: 'Aarav Sharma',
      rollNo: '2510990101',
      email: 'aarav@chitkara.edu.in',
      branch: 'CSE',
      semester: 3,
      cgpa: 9.2,
      internships: 1.5,
    });
    expect(floatErrors.internships).toBeDefined();
  });

  it('flags missing required fields and invalid email/cgpa/semester', () => {
    const errors = validateStudent({
      name: '',
      rollNo: '',
      email: 'not-an-email',
      branch: '',
      semester: 12,
      cgpa: 11.5,
    });
    expect(errors.name).toBeDefined();
    expect(errors.rollNo).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.branch).toBeDefined();
    expect(errors.semester).toBeDefined();
    expect(errors.cgpa).toBeDefined();
  });
});
