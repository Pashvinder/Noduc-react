/*
 * Unit tests for checkPassword rules, personal info exclusion, and strength levels.
 * Course concept: Pure function unit testing with Vitest.
 */
import { describe, it, expect } from 'vitest';
import { checkPassword } from '../utils/passwordValidator.js';

function getRule(result, id) {
  return result.rules.find((rule) => rule.id === id);
}

describe('checkPassword', () => {
  it('passes all rules for a strong compliant password', () => {
    const res = checkPassword('KiteRiver#2026', {
      email: 'aarav.sharma@chitkara.edu.in',
      fullName: 'Aarav Sharma',
    });
    expect(res.allPassed).toBe(true);
    expect(res.strength).toBe('Strong');
    expect(res.score).toBeGreaterThanOrEqual(85);
    expect(res.rules.every((r) => r.passed)).toBe(true);
  });

  it('validates length between 8 and 64 characters', () => {
    expect(getRule(checkPassword('Ab1!xyz'), 'length').passed).toBe(false);
    expect(getRule(checkPassword('Ab1!' + 'x'.repeat(61)), 'length').passed).toBe(false);
    expect(getRule(checkPassword('Ab1!wxyz'), 'length').passed).toBe(true);
  });

  it('validates lowercase, uppercase, number, special char, and spaces', () => {
    expect(getRule(checkPassword('ABC12345!'), 'lowercase').passed).toBe(false);
    expect(getRule(checkPassword('abc12345!'), 'uppercase').passed).toBe(false);
    expect(getRule(checkPassword('Abcdefgh!'), 'number').passed).toBe(false);
    expect(getRule(checkPassword('Abcdefg1'), 'special').passed).toBe(false);
    expect(getRule(checkPassword('Abc 1234!'), 'no-spaces').passed).toBe(false);
  });

  it('rejects email local part and 3+ letter name parts case-insensitively', () => {
    const withEmail = checkPassword('MyAarav!99', {
      email: 'aarav@chitkara.edu.in',
      fullName: 'Diya Verma',
    });
    expect(getRule(withEmail, 'no-personal').passed).toBe(false);
    expect(withEmail.allPassed).toBe(false);

    const withName = checkPassword('HelloVERMA!1', {
      email: 'student@chitkara.edu.in',
      fullName: 'Diya Verma',
    });
    expect(getRule(withName, 'no-personal').passed).toBe(false);

    const withShortName = checkPassword('JoMint!2026', {
      email: 'ab@chitkara.edu.in',
      fullName: 'Jo Li',
    });
    expect(getRule(withShortName, 'no-personal').passed).toBe(true);
  });

  it('rejects common passwords and 4+ repeated characters', () => {
    const common = checkPassword('chitkara');
    expect(getRule(common, 'not-common').passed).toBe(false);
    expect(common.allPassed).toBe(false);

    const commonUpper = checkPassword('Nodus123');
    expect(getRule(commonUpper, 'not-common').passed).toBe(false);

    const repeated = checkPassword('Ab1!aaaa');
    expect(getRule(repeated, 'no-repeat').passed).toBe(false);
    expect(repeated.allPassed).toBe(false);

    const threeRepeat = checkPassword('Ab1!aaa9');
    expect(getRule(threeRepeat, 'no-repeat').passed).toBe(true);
  });

  it('computes Weak, Fair, Good, and Strong strength levels', () => {
    expect(checkPassword('').strength).toBe('Weak');
    expect(checkPassword('abc').strength).toBe('Weak');
    expect(checkPassword('abcdefgh').strength).toBe('Fair');
    expect(checkPassword('Ab1!wxyz').strength).toBe('Good');
    expect(checkPassword('Ab1!wxyz9876').strength).toBe('Strong');
  });
});
