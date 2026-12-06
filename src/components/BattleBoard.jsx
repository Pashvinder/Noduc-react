/*
 * Comparison board table for Battle Mode showing avatars, metrics, and score row.
 * Course concept: Flexbox rows, conditional winner styling, Avatar composition.
 */
import { Check } from 'lucide-react';
import Avatar from './Avatar.jsx';

function BattleRow({ label, leftVal, rightVal, leftDisplay, rightDisplay, isScore = false }) {
  const leftWins = Number(leftVal) > Number(rightVal);
  const rightWins = Number(rightVal) > Number(leftVal);
  const rowClass = isScore ? 'battle-row battle-score-row' : 'battle-row';

  return (
    <div className={rowClass}>
      <div className={leftWins ? 'battle-cell battle-winner tabular-nums' : 'battle-cell tabular-nums'}>
        <span>{leftDisplay !== undefined ? leftDisplay : leftVal}</span>
        {leftWins && <Check size={14} aria-label="Higher" />}
      </div>
      <div className="battle-metric">{label}</div>
      <div className={rightWins ? 'battle-cell battle-winner tabular-nums' : 'battle-cell tabular-nums'}>
        <span>{rightDisplay !== undefined ? rightDisplay : rightVal}</span>
        {rightWins && <Check size={14} aria-label="Higher" />}
      </div>
    </div>
  );
}

function BattleBoard({ leftStudent, rightStudent, metrics, leftScore, rightScore }) {
  return (
    <div className="card battle-board">
      <div className="battle-row battle-head">
        <div className="battle-head-student">
          <Avatar src={leftStudent.photo} name={leftStudent.name} size={64} />
          <span className="battle-head-name">{leftStudent.name}</span>
          <span className="battle-head-roll tabular-nums">{leftStudent.rollNo}</span>
        </div>
        <div className="battle-metric">Metric</div>
        <div className="battle-head-student">
          <Avatar src={rightStudent.photo} name={rightStudent.name} size={64} />
          <span className="battle-head-name">{rightStudent.name}</span>
          <span className="battle-head-roll tabular-nums">{rightStudent.rollNo}</span>
        </div>
      </div>
      {metrics.map((m) => (
        <BattleRow key={m.label} label={m.label} leftVal={m.left} rightVal={m.right} />
      ))}
      <BattleRow
        label="Score (/10)"
        leftVal={leftScore}
        rightVal={rightScore}
        leftDisplay={`${leftScore} / 10`}
        rightDisplay={`${rightScore} / 10`}
        isScore
      />
    </div>
  );
}

export default BattleBoard;
