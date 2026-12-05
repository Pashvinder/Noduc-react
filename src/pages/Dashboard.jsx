/*
 * Dashboard page showing summary stat tiles and recent students.
 * Course concept: CSS Grid, useMemo for derived stats, React Router Link.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users, Award, BookOpen, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStudents } from '../context/StudentContext.jsx';
import { computeDashboardStats } from '../utils/stats.js';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import '../styles/Dashboard.css';

function Dashboard() {
  const { userName, role } = useAuth();
  const { students, isLoading, errorMessage, reloadStudents } = useStudents();

  const stats = useMemo(() => computeDashboardStats(students), [students]);

  const recentStudents = useMemo(() => {
    const copy = [...students];
    copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return copy.slice(0, 5);
  }, [students]);

  return (
    <section className="page-section">
      {isLoading && <Loader message="Loading dashboard..." />}
      {errorMessage && <ErrorMessage message={errorMessage} onRetry={reloadStudents} />}
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="dashboard-welcome">
            Signed in as {userName || 'User'} ({role || 'viewer'})
          </p>
        </div>
        <Link to="/students" className="dashboard-cta">
          View All Students
        </Link>
      </header>

      <div className="stats-grid">
        <article className="stat-tile">
          <Users size={22} className="stat-icon" />
          <span className="stat-label">Total Students</span>
          <strong className="stat-value">{stats.totalStudents}</strong>
        </article>
        <article className="stat-tile">
          <TrendingUp size={22} className="stat-icon" />
          <span className="stat-label">Average CGPA</span>
          <strong className="stat-value">{stats.averageCgpa}</strong>
        </article>
        <article className="stat-tile">
          <Award size={22} className="stat-icon" />
          <span className="stat-label">Top Performer</span>
          <strong className="stat-value">
            {stats.topStudent ? stats.topStudent.name : 'N/A'}
          </strong>
        </article>
        <article className="stat-tile">
          <BookOpen size={22} className="stat-icon" />
          <span className="stat-label">Branches</span>
          <strong className="stat-value">{stats.branchCount}</strong>
        </article>
      </div>

      <section className="card">
        <h2 className="recent-heading">Recent Students</h2>
        <ul className="recent-list">
          {recentStudents.map((student) => (
            <li key={student.id} className="recent-item">
              <div>
                <Link to={`/students/${student.id}`} className="recent-name">
                  {student.name}
                </Link>
                <span className="recent-meta">
                  {student.branch} · Sem {student.semester}
                </span>
              </div>
              <span className="recent-cgpa">CGPA {student.cgpa}</span>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}

export default Dashboard;
