/*
 * Student portal identity header and semester tab navigation bar.
 * Course concept: Reusable header, NavLink vs button tabs, current semester badge.
 */
import { NavLink } from 'react-router-dom';
import Avatar from '../Avatar.jsx';
import '../../styles/StudentPortal.css';

function StudentPortalHeader({ student, activeTab = 'overview', onSelectTab = null }) {
  const maxSem = Math.max(1, Number(student.semester) || 1);
  const semesters = Array.from({ length: maxSem }, (_, idx) => idx + 1);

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
