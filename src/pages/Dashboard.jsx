/*
 * Dashboard page showing summary stat tiles and recent students.
 * Course concept: CSS Grid, useMemo for derived stats, React Router Link.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users, Award, BookOpen, TrendingUp, ArrowRight, Swords, Compass, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStudents } from '../context/StudentContext.jsx';
import { computeDashboardStats } from '../utils/stats.js';
import MoodTag from '../components/MoodTag.jsx';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import '../styles/Dashboard.css';

function getInitials(name) {
  if (!name) return '?';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function Dashboard() {
  const { userName, role } = useAuth();
  const { students, isLoading, errorMessage, reloadStudents } = useStudents();

  const stats = useMemo(() => computeDashboardStats(students), [students]);

  const recentStudents = useMemo(() => {
    const copy = [...students];
    copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return copy.slice(0, 5);
  }, [students]);

  const branchBreakdown = useMemo(() => {
    const counts = {};
    for (let i = 0; i < students.length; i += 1) {
      const b = students[i].branch || 'Other';
      counts[b] = (counts[b] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([branch, count]) => ({
        branch,
        count,
        pct: students.length > 0 ? Math.round((count / students.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, [students]);

  return (
    <section className="page-section">
      {isLoading && <Loader message="Loading dashboard..." />}
      {errorMessage && <ErrorMessage message={errorMessage} onRetry={reloadStudents} />}

      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="dashboard-welcome">
            Cohort overview · Signed in as {userName || 'User'} ({role || 'viewer'})
          </p>
        </div>
        <Link to="/students" className="dashboard-cta">
          <span>Browse Students</span>
          <ArrowRight size={16} />
        </Link>
      </header>

      <div className="stats-grid">
        <article className="stat-tile">
          <div className="stat-top">
            <span className="stat-label">Total Students</span>
            <Users size={18} className="stat-icon" />
          </div>
          <strong className="stat-value tabular-nums">{stats.totalStudents}</strong>
          <span className="stat-sub">Active cohort records</span>
        </article>

        <article className="stat-tile">
          <div className="stat-top">
            <span className="stat-label">Average CGPA</span>
            <TrendingUp size={18} className="stat-icon" />
          </div>
          <strong className="stat-value tabular-nums">{stats.averageCgpa}</strong>
          <span className="stat-sub">Scale of 10.0</span>
        </article>

        <article className="stat-tile">
          <div className="stat-top">
            <span className="stat-label">Top Performer</span>
            <Award size={18} className="stat-icon" />
          </div>
          <strong className="stat-value stat-value-name">
            {stats.topStudent ? (
              <Link to={`/students/${stats.topStudent.id}`} className="stat-link">
                {stats.topStudent.name}
              </Link>
            ) : (
              'N/A'
            )}
          </strong>
          <span className="stat-sub tabular-nums">
            {stats.topStudent ? `CGPA ${stats.topStudent.cgpa} · ${stats.topStudent.branch}` : 'No records yet'}
          </span>
        </article>

        <article className="stat-tile">
          <div className="stat-top">
            <span className="stat-label">Branches</span>
            <BookOpen size={18} className="stat-icon" />
          </div>
          <strong className="stat-value tabular-nums">{stats.branchCount}</strong>
          <span className="stat-sub">Departments represented</span>
        </article>
      </div>

      <div className="dashboard-columns">
        <section className="card dashboard-panel">
          <div className="panel-header">
            <h2>Recent Students</h2>
            <Link to="/students" className="panel-link">
              View all
            </Link>
          </div>

          {recentStudents.length === 0 ? (
            <EmptyState
              title="No students yet"
              description="Add students from the directory to populate your cohort."
            />
          ) : (
            <ul className="recent-list">
              {recentStudents.map((student) => (
                <li key={student.id} className="recent-item">
                  <div className="recent-left">
                    <span className="recent-avatar" aria-hidden="true">
                      {getInitials(student.name)}
                    </span>
                    <div className="recent-info">
                      <Link to={`/students/${student.id}`} className="recent-name">
                        {student.name}
                      </Link>
                      <span className="recent-meta">
                        {student.rollNo} · {student.branch} · Sem {student.semester}
                      </span>
                    </div>
                  </div>
                  <div className="recent-right">
                    <MoodTag mood={student.mood} />
                    <span className="recent-cgpa tabular-nums">CGPA {student.cgpa}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="dashboard-aside">
          <section className="card dashboard-panel">
            <div className="panel-header">
              <h2>Branch Breakdown</h2>
            </div>
            {branchBreakdown.length === 0 ? (
              <p className="dashboard-muted">No branch data available.</p>
            ) : (
              <ul className="branch-list">
                {branchBreakdown.map((item) => (
                  <li key={item.branch} className="branch-row">
                    <div className="branch-label-row">
                      <span className="branch-name">{item.branch}</span>
                      <span className="branch-count tabular-nums">
                        {item.count} ({item.pct}%)
                      </span>
                    </div>
                    <div className="branch-bar-track" aria-hidden="true">
                      <div className="branch-bar-fill" style={{ width: `${item.pct}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card dashboard-panel">
            <div className="panel-header">
              <h2>Workspace Tools</h2>
            </div>
            <div className="quick-tools">
              <Link to="/battle" className="quick-tool-link">
                <Swords size={18} className="quick-tool-icon" />
                <div>
                  <span className="quick-tool-title">Battle Mode</span>
                  <span className="quick-tool-desc">Compare two students side by side</span>
                </div>
              </Link>
              <Link to="/career" className="quick-tool-link">
                <Compass size={18} className="quick-tool-icon" />
                <div>
                  <span className="quick-tool-title">Career Predictor</span>
                  <span className="quick-tool-desc">Role fit and skill gap analysis</span>
                </div>
              </Link>
              <Link to="/teammates" className="quick-tool-link">
                <UserPlus size={18} className="quick-tool-icon" />
                <div>
                  <span className="quick-tool-title">Teammate Finder</span>
                  <span className="quick-tool-desc">Match students to a project idea</span>
                </div>
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
}

export default Dashboard;
