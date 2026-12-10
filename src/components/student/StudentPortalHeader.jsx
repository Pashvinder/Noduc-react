/*
 * Student portal identity header and semester tab navigation bar with optional '+' next-semester trigger.
 * Course concept: Reusable header, NavLink vs button tabs, role-gated '+' add semester action.
 */
import { NavLink } from 'react-router-dom';
import { Plus } from 'lucide-react';
import Avatar from '../Avatar.jsx';
import '../../styles/StudentPortal.css';

function StudentPortalHeader({
  student,
  records = [],
  activeTab = 'overview',
  onSelectTab = null,
  onAddSemester = null,
}) {
  const highestRecordSem = records.reduce((max, r) => Math.max(max, Number(r.semester) || 1), 1);
  const maxSem = Math.min(8, Math.max(1, Number(student.semester) || 1, highestRecordSem));
  const semesters = Array.from({ length: maxSem }, (_, idx) => idx + 1);
  const nextSem = maxSem + 1;

  return (
    <div className="portal-panel">
      <header className="card student-portal-header">
        <div className="student-portal-id">
          <Avatar src={student.photo} name={student.name} size={56} />
          <div>
            <h1>{student.name}</h1>
            <p className="student-portal-meta tabular-nums">
              {student.rollNo} · {student.branch} · Semester {student.semester}
            </p>
            {student.batch && <p className="student-portal-batch">{student.batch}</p>}
          </div>
        </div>
      </header>

      <nav className="sem-tabs-bar" aria-label="Semester navigation">
        {onSelectTab ? (
          <>
            <button
              type="button"
              className={activeTab === 'overview' ? 'sem-tab-link sem-tab-active' : 'sem-tab-link'}
              onClick={() => onSelectTab('overview')}
            >
              Overview
            </button>
            {semesters.map((num) => (
              <button
                key={num}
                type="button"
                className={Number(activeTab) === num ? 'sem-tab-link sem-tab-active' : 'sem-tab-link'}
                onClick={() => onSelectTab(num)}
              >
                <span>Sem {num}</span>
                {num === maxSem && <span className="sem-current-tag">Current</span>}
              </button>
            ))}
            {onAddSemester && maxSem < 8 && (
              <button
                type="button"
                className={Number(activeTab) === nextSem ? 'sem-tab-link sem-tab-add sem-tab-active' : 'sem-tab-link sem-tab-add'}
                onClick={() => onAddSemester(nextSem)}
                aria-label={`Add Sem ${nextSem}`}
                title={`Add Semester ${nextSem}`}
              >
                <Plus size={15} aria-hidden="true" />
                <span>Sem {nextSem}</span>
              </button>
            )}
          </>
        ) : (
          <>
            <NavLink
              to="/me"
              end
              className={({ isActive }) => (isActive ? 'sem-tab-link sem-tab-active' : 'sem-tab-link')}
            >
              Overview
            </NavLink>
            {semesters.map((num) => (
              <NavLink
                key={num}
                to={`/me/semester/${num}`}
                className={({ isActive }) => (isActive ? 'sem-tab-link sem-tab-active' : 'sem-tab-link')}
              >
                <span>Sem {num}</span>
                {num === maxSem && <span className="sem-current-tag">Current</span>}
              </NavLink>
            ))}
          </>
        )}
      </nav>
    </div>
  );
}

export default StudentPortalHeader;
