/*
 * Battle Mode page comparing two students side by side with weighted score.
 * Course concept: Lifting state up, Flexbox comparison rows, derived calculations.
 */
import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { useStudents } from '../context/StudentContext.jsx';
import { calculateScore, pickBattleWinner } from '../utils/score.js';
import BattleSelector from '../components/BattleSelector.jsx';
import BattleBoard from '../components/BattleBoard.jsx';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import '../styles/Battle.css';

function Battle() {
  const { students } = useStudents();
  const [leftId, setLeftId] = useState(students[0] ? String(students[0].id) : '');
  const [rightId, setRightId] = useState(students[1] ? String(students[1].id) : '');
  const [leftRoll, setLeftRoll] = useState(students[0] ? students[0].rollNo : '');
  const [rightRoll, setRightRoll] = useState(students[1] ? students[1].rollNo : '');
  const [leftErr, setLeftErr] = useState('');
  const [rightErr, setRightErr] = useState('');

  if (students.length < 2) {
    return (
      <section className="page-section">
        <h1>Battle Mode</h1>
        <EmptyState title="Need two students" description="Add more students to compare." />
      </section>
    );
  }

  const options = students.map((s) => ({ value: String(s.id), label: `${s.name} (${s.branch})` }));
  const leftStudent = students.find((s) => String(s.id) === leftId) || students[0];
  const rightStudent = students.find((s) => String(s.id) === rightId) || students[1];
  const leftScore = calculateScore(leftStudent);
  const rightScore = calculateScore(rightStudent);
  const outcome = leftStudent && rightStudent ? pickBattleWinner(leftStudent, rightStudent) : null;

  function selectSide(side, nextId) {
    const found = students.find((s) => String(s.id) === String(nextId));
    if (side === 'left') {
      setLeftId(nextId); setLeftRoll(found ? found.rollNo : ''); setLeftErr('');
    } else {
      setRightId(nextId); setRightRoll(found ? found.rollNo : ''); setRightErr('');
    }
  }

  function searchRoll(side) {
    const query = (side === 'left' ? leftRoll : rightRoll).trim().toLowerCase();
    const match = students.find((s) => String(s.rollNo || '').toLowerCase() === query);
    if (!match) {
      if (side === 'left') setLeftErr('Not found'); else setRightErr('Not found');
      return;
    }
    selectSide(side, String(match.id));
  }

  function handleSwap() {
    setLeftId(String(rightStudent.id));
    setRightId(String(leftStudent.id));
    setLeftRoll(rightStudent.rollNo || '');
    setRightRoll(leftStudent.rollNo || '');
    setLeftErr('');
    setRightErr('');
  }

  const metrics = [
    { label: 'CGPA', left: leftStudent.cgpa, right: rightStudent.cgpa },
    { label: 'Skills', left: (leftStudent.skills || []).length, right: (rightStudent.skills || []).length },
    { label: 'Projects', left: leftStudent.projects || 0, right: rightStudent.projects || 0 },
    { label: 'Internships', left: leftStudent.internships || 0, right: rightStudent.internships || 0 },
    { label: 'Semesters', left: leftStudent.semester, right: rightStudent.semester },
  ];

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1>Battle Mode</h1>
          <p className="battle-subtitle">Side-by-side student comparison</p>
        </div>
      </header>

      <div className="battle-selectors">
        <BattleSelector
          id="battle-left" label="Student A" selectedId={String(leftStudent.id)} options={options}
          rollInput={leftRoll} rollError={leftErr}
          onSelectChange={(val) => selectSide('left', val)}
          onRollInputChange={(val) => { setLeftRoll(val); if (leftErr) setLeftErr(''); }}
          onRollSubmit={() => searchRoll('left')}
        />
        <div className="battle-swap-wrap">
          <Button variant="secondary" size="small" onClick={handleSwap} ariaLabel="Swap students">
            <ArrowLeftRight size={16} /><span>Swap</span>
          </Button>
        </div>
        <BattleSelector
          id="battle-right" label="Student B" selectedId={String(rightStudent.id)} options={options}
          rollInput={rightRoll} rollError={rightErr}
          onSelectChange={(val) => selectSide('right', val)}
          onRollInputChange={(val) => { setRightRoll(val); if (rightErr) setRightErr(''); }}
          onRollSubmit={() => searchRoll('right')}
        />
      </div>

      <BattleBoard
        leftStudent={leftStudent}
        rightStudent={rightStudent}
        metrics={metrics}
        leftScore={leftScore}
        rightScore={rightScore}
      />

      {outcome && (
        <>
          <div className="card battle-winner-box">
            <span className="battle-winner-label">Winner</span>
            <div className="battle-winner-name">
              {outcome.isTie ? 'Tie' : outcome.winner.name}
            </div>
            <p className="battle-winner-score tabular-nums">
              {outcome.score} / 10
            </p>
          </div>
          <p className="battle-score-explain">
            CGPA 4, Skills 2, Projects 2, Internships 1.5, Semesters 0.5
          </p>
        </>
      )}
    </section>
  );
}

export default Battle;
