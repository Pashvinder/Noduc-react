/*
 * Battle Mode page comparing two students side by side and highlighting winners.
 * Course concept: Lifting state up, Flexbox, derived comparisons.
 */
import { useState } from 'react';
import { ArrowLeftRight, Check } from 'lucide-react';
import { useStudents } from '../context/StudentContext.jsx';
import { calculateBadges } from '../utils/badges.js';
import Select from '../components/Select.jsx';
import Button from '../components/Button.jsx';
import MoodTag from '../components/MoodTag.jsx';
import EmptyState from '../components/EmptyState.jsx';
import '../styles/Battle.css';

function BattleRow({ label, leftValue, rightValue }) {
  const leftNum = Number(leftValue);
  const rightNum = Number(rightValue);
  const leftWins = leftNum > rightNum;
  const rightWins = rightNum > leftNum;

  return (
    <div className="battle-row">
      <div className={leftWins ? 'battle-cell battle-winner tabular-nums' : 'battle-cell tabular-nums'}>
        <span>{leftValue}</span>
        {leftWins && <Check size={14} aria-label="Higher" />}
      </div>
      <div className="battle-metric">{label}</div>
      <div className={rightWins ? 'battle-cell battle-winner tabular-nums' : 'battle-cell tabular-nums'}>
        <span>{rightValue}</span>
        {rightWins && <Check size={14} aria-label="Higher" />}
      </div>
    </div>
  );
}

function Battle() {
  const { students } = useStudents();
  const [leftId, setLeftId] = useState(students[0] ? String(students[0].id) : '');
  const [rightId, setRightId] = useState(students[1] ? String(students[1].id) : '');

  if (students.length < 2) {
    return (
      <section className="page-section">
        <h1>Battle Mode</h1>
        <EmptyState
          title="Need at least two students"
          description="Add more students to compare them side by side."
        />
      </section>
    );
  }

  const options = students.map((s) => ({ value: String(s.id), label: `${s.name} (${s.branch})` }));
  const leftStudent = students.find((s) => String(s.id) === leftId) || students[0];
  const rightStudent = students.find((s) => String(s.id) === rightId) || students[1];

  const metrics = [
    { label: 'CGPA', left: leftStudent.cgpa, right: rightStudent.cgpa },
    { label: 'Skills', left: (leftStudent.skills || []).length, right: (rightStudent.skills || []).length },
    { label: 'Projects', left: leftStudent.projects || 0, right: rightStudent.projects || 0 },
    { label: 'Badges', left: calculateBadges(leftStudent).length, right: calculateBadges(rightStudent).length },
    { label: 'Semester', left: leftStudent.semester, right: rightStudent.semester },
  ];

  let leftScore = 0;
  let rightScore = 0;
  for (let i = 0; i < metrics.length; i += 1) {
    if (Number(metrics[i].left) > Number(metrics[i].right)) leftScore += 1;
    else if (Number(metrics[i].right) > Number(metrics[i].left)) rightScore += 1;
  }

  function handleSwap() {
    const prevLeft = String(leftStudent.id);
    const prevRight = String(rightStudent.id);
    setLeftId(prevRight);
    setRightId(prevLeft);
  }

  const summaryText =
    leftScore === rightScore
      ? `Tied ${leftScore}–${rightScore}`
      : leftScore > rightScore
        ? `${leftStudent.name} leads ${leftScore}–${rightScore}`
        : `${rightStudent.name} leads ${rightScore}–${leftScore}`;

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1>Battle Mode</h1>
          <p className="battle-subtitle">Side-by-side academic and project comparison</p>
        </div>
        <span className="battle-score-pill tabular-nums">{summaryText}</span>
      </header>

      <div className="battle-selectors">
        <div className="card battle-picker">
          <Select
            id="battle-left"
            label="Student A"
            value={String(leftStudent.id)}
            onChange={(e) => setLeftId(e.target.value)}
            options={options}
          />
          <div className="battle-picker-meta">
            <span>{leftStudent.rollNo} · Sem {leftStudent.semester}</span>
            <MoodTag mood={leftStudent.mood} />
          </div>
        </div>

        <div className="battle-swap-wrap">
          <Button variant="secondary" size="small" onClick={handleSwap} ariaLabel="Swap students">
            <ArrowLeftRight size={16} />
            <span>Swap</span>
          </Button>
        </div>

        <div className="card battle-picker">
          <Select
            id="battle-right"
            label="Student B"
            value={String(rightStudent.id)}
            onChange={(e) => setRightId(e.target.value)}
            options={options}
          />
          <div className="battle-picker-meta">
            <span>{rightStudent.rollNo} · Sem {rightStudent.semester}</span>
            <MoodTag mood={rightStudent.mood} />
          </div>
        </div>
      </div>

      <div className="card battle-board">
        <div className="battle-row battle-head">
          <div className="battle-cell">{leftStudent.name}</div>
          <div className="battle-metric">Metric</div>
          <div className="battle-cell">{rightStudent.name}</div>
        </div>
        {metrics.map((m) => (
          <BattleRow key={m.label} label={m.label} leftValue={m.left} rightValue={m.right} />
        ))}
      </div>
    </section>
  );
}

export default Battle;
