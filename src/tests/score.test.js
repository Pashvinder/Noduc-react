/*
 * Unit tests for calculateScore and pickBattleWinner in utils/score.js.
 * Course concept: Pure function testing, boundary caps, tie-breaker assertions.
 */
import { describe, it, expect } from 'vitest';
import { calculateScore, pickBattleWinner } from '../utils/score.js';

describe('calculateScore', () => {
  it('returns 10 for a perfect student', () => {
    const perfect = {
      cgpa: 10,
      skills: new Array(10).fill({ name: 'Skill', level: 90 }),
      projects: 6,
      internships: 3,
      semester: 8,
    };
    expect(calculateScore(perfect)).toBe(10);
  });

  it('returns low value (0) for an empty student', () => {
    expect(calculateScore({})).toBe(0);
    expect(calculateScore({ cgpa: 0, skills: [], projects: 0, internships: 0, semester: 0 })).toBe(0);
  });

  it('caps skills, projects, and internships at their max limits', () => {
    const overCap = {
      cgpa: 10,
      skills: new Array(25).fill({ name: 'S', level: 80 }),
      projects: 20,
      internships: 12,
      semester: 8,
    };
    expect(calculateScore(overCap)).toBe(10);
  });

  it('picks higher CGPA when total scores are tied, and reports tie if CGPA also equals', () => {
    const studentA = { id: 'a', name: 'A', cgpa: 9.0, skills: [], projects: 0, internships: 0, semester: 4 };
    const studentB = { id: 'b', name: 'B', cgpa: 8.5, skills: [{ name: 'JS' }], projects: 0, internships: 0, semester: 4 };
    expect(calculateScore(studentA)).toBe(3.9);
    expect(calculateScore(studentB)).toBe(3.9);

    const outcome = pickBattleWinner(studentA, studentB);
    expect(outcome.isTie).toBe(false);
    expect(outcome.winner.id).toBe('a');

    const tieOutcome = pickBattleWinner(studentA, { ...studentA, id: 'c', name: 'C' });
    expect(tieOutcome.isTie).toBe(true);
    expect(tieOutcome.winner).toBeNull();
  });
});
