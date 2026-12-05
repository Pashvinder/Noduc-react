/*
 * Battle Mode page comparing two students side by side and highlighting winners.
 * Course concept: Lifting state up, Flexbox, derived comparisons.
 */
import { useState } from 'react';
import { useStudents } from '../context/StudentContext.jsx';
import { calculateBadges } from '../utils/badges.js';
import Select from '../components/Select.jsx';
import EmptyState from '../components/EmptyState.jsx';
import '../styles/Battle.css';

function BattleRow({ label, leftValue, rightValue }) {
  const leftWins = Number(leftValue) > Number(rightValue);
  const rightWins = Number(rightValue) > Number(leftValue);

  return (
    <div className="battle-row">
      <div className={leftWins ? 'battle-cell battle-winner' : 'battle-cell'}>
        {leftValue}
      </div>
      <div className="battle-metric">{label}</div>
      <div className={rightWins ? 'battle-cell battle-winner' : 'battle-cell'}>
        {rightValue}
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

  const options = students.map((s) => ({ value: String(s.id), label: s.name }));
  const leftStudent = students.find((s) => String(s.id) === leftId) || students[0];
  const rightStudent = students.find((s) => String(s.id) === rightId) || students[1];

  return (
    <section className="page-section">
      <header className="page-header">
        <h1>Battle Mode</h1>
      </header>

      <div className="battle-selectors">
        <Select
          id="battle-left"
          label="Student A"
          value={String(leftStudent.id)}
          onChange={(e) => setLeftId(e.target.value)}
          options={options}
        />
        <Select
          id="battle-right"
          label="Student B"
          value={String(rightStudent.id)}
          onChange={(e) => setRightId(e.target.value)}
          options={options}
        />
      </div>

      <div className="card battle-board">
        <div className="battle-row battle-head">
          <div className="battle-cell">{leftStudent.name}</div>
          <div className="battle-metric">Metric</div>
          <div className="battle-cell">{rightStudent.name}</div>
        </div>
        <BattleRow label="CGPA" leftValue={leftStudent.cgpa} rightValue={rightStudent.cgpa} />
        <BattleRow
          label="Skills"
          leftValue={(leftStudent.skills || []).length}
          rightValue={(rightStudent.skills || []).length}
        />
        <BattleRow
          label="Projects"
          leftValue={leftStudent.projects || 0}
          rightValue={rightStudent.projects || 0}
        />
        <BattleRow
          label="Badges"
          leftValue={calculateBadges(leftStudent).length}
          rightValue={calculateBadges(rightStudent).length}
        />
        <BattleRow
          label="Semester"
          leftValue={leftStudent.semester}
          rightValue={rightStudent.semester}
        />
      </div>
    </section>
  );
}

export default Battle;
