/*
 * Goal CGPA planner and anonymous class standing cards for Student Overview.
 * Course concept: Derived calculations (requiredSgpa), privacy-safe cohort standing.
 */
import { useState } from 'react';
import { requiredSgpa } from '../../utils/semesterStats.js';
import Input from '../Input.jsx';

export function GoalPlannerCard({ records, currentSemester }) {
  const [targetInput, setTargetInput] = useState('8.5');
  const remaining = Math.max(0, 8 - (Number(currentSemester) || 1));
  const targetNum = Number(targetInput);
  const hasValidTarget = targetInput.trim() !== '' && !Number.isNaN(targetNum) && targetNum >= 0 && targetNum <= 10;

  const needed = hasValidTarget
    ? requiredSgpa({ targetCgpa: targetNum, records, remainingSemesters: remaining, creditsPerSemester: 20 })
    : null;

  return (
    <section className="card portal-panel">
      <h2>Goal planner</h2>
      <div className="goal-row">
        <Input
          id="goal-target-cgpa"
          label="Target CGPA"
          type="number"
          min="0"
          max="10"
          step="0.1"
          value={targetInput}
          onChange={(e) => setTargetInput(e.target.value)}
          placeholder="e.g. 8.5"
        />
      </div>
      {hasValidTarget && (
        <div className="goal-result tabular-nums" aria-live="polite">
          {needed === 'Not reachable' ? (
            <strong>Not reachable in remaining {remaining} semester(s) (above 10.00).</strong>
          ) : (
            <span>
              Average SGPA needed in remaining {remaining} semester(s):{' '}
              <strong>{Number(needed).toFixed(2)}</strong>
            </span>
          )}
        </div>
      )}
      <p className="goal-note">Assumes 20 credits per semester across 8 semesters.</p>
    </section>
  );
}

export function ClassStandingCard({ classStats, ownSgpa }) {
  if (!classStats || classStats.student_count < 5) {
    return null;
  }

  return (
    <section className="card portal-panel">
      <h2>Class standing</h2>
      <div className="standing-box tabular-nums">
        {classStats.percentile_band && (
          <span className="standing-band">{classStats.percentile_band}</span>
        )}
        <span>
          Your latest SGPA: <strong>{ownSgpa !== null ? ownSgpa : 'Pending'}</strong>
        </span>
        <span>
          Class average SGPA: <strong>{classStats.avg_sgpa}</strong>
        </span>
      </div>
      <p className="goal-note">Anonymous standing across {classStats.student_count} students.</p>
    </section>
  );
}
