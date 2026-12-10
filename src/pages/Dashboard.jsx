/*
 * Dashboard page showing cohort stats, recent students, tools, and Admin extras.
 * Course concept: CSS Grid, useMemo for derived stats, role-gated Admin insights.
 */
import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users, Award, BookOpen, TrendingUp, ArrowRight, Swords, Compass, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStudents } from '../context/StudentContext.jsx';
import { computeDashboardStats } from '../utils/stats.js';
import { getAllSemesterRecords } from '../services/semesterService.js';
import { getRoleLabel } from '../utils/roleHome.js';
import Avatar from '../components/Avatar.jsx';
import BranchBreakdown from '../components/BranchBreakdown.jsx';
import ProfilePhotoPrompt from '../components/ProfilePhotoPrompt.jsx';
import AtRiskCard from '../components/admin/AtRiskCard.jsx';
import DepartmentCgpaCard from '../components/admin/DepartmentCgpaCard.jsx';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import '../styles/Dashboard.css';

function Dashboard() {
  const { userName, role, canManage } = useAuth();
  const { students, isLoading, errorMessage, reloadStudents } = useStudents();
  const [semRecords, setSemRecords] = useState([]);
  const stats = useMemo(() => computeDashboardStats(students), [students]);

  useEffect(() => {
    if (!canManage) return undefined;
    let active = true;
    getAllSemesterRecords()
      .then((data) => { if (active) setSemRecords(data); })
      .catch(() => { if (active) setSemRecords([]); });
    return () => { active = false; };
  }, [canManage, students]);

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
            Cohort overview · Signed in as {userName || 'User'} ({getRoleLabel(role)})
          </p>
        </div>
        <Link to="/students" className="dashboard-cta">
          <span>Browse Students</span>
          <ArrowRight size={16} />
        </Link>
      </header>

      <ProfilePhotoPrompt />

      <div className="stats-grid">
        <article className="stat-tile">
          <div className="stat-top"><span className="stat-label">Total Students</span><Users size={18} className="stat-icon" /></div>
          <strong className="stat-value tabular-nums">{stats.totalStudents}</strong>
          <span className="stat-sub">Active cohort records</span>
        </article>
        <article className="stat-tile">
          <div className="stat-top"><span className="stat-label">Average CGPA</span><TrendingUp size={18} className="stat-icon" /></div>
          <strong className="stat-value tabular-nums">{stats.averageCgpa}</strong>
          <span className="stat-sub">Scale of 10.0</span>
        </article>
        <article className="stat-tile">
          <div className="stat-top"><span className="stat-label">Top Performer</span><Award size={18} className="stat-icon" /></div>
          <strong className="stat-value stat-value-name">
            {stats.topStudent ? <Link to={`/students/${stats.topStudent.id}`} className="stat-link">{stats.topStudent.name}</Link> : 'N/A'}
          </strong>
          <span className="stat-sub tabular-nums">
            {stats.topStudent ? `CGPA ${stats.topStudent.cgpa} · ${stats.topStudent.branch}` : 'No records yet'}
          </span>
        </article>
        <article className="stat-tile">
          <div className="stat-top"><span className="stat-label">Branches</span><BookOpen size={18} className="stat-icon" /></div>
          <strong className="stat-value tabular-nums">{stats.branchCount}</strong>
          <span className="stat-sub">Departments represented</span>
        </article>
      </div>

      <div className="dashboard-columns">
        <div className="dashboard-aside">
          <section className="card dashboard-panel">
            <div className="panel-header"><h2>Recent Students</h2><Link to="/students" className="panel-link">View all</Link></div>
            {recentStudents.length === 0 ? (
              <EmptyState title="No students yet" description="Add students to get started." />
            ) : (
              <ul className="recent-list">
                {recentStudents.map((student) => (
                  <li key={student.id} className="recent-item">
                    <div className="recent-left">
                      <Avatar src={student.photo} name={student.name} size={36} />
                      <div className="recent-info">
                        <Link to={`/students/${student.id}`} className="recent-name">{student.name}</Link>
                        <span className="recent-meta">{student.rollNo} · {student.branch} · Sem {student.semester}</span>
                      </div>
                    </div>
                    <div className="recent-right"><span className="recent-cgpa tabular-nums">CGPA {student.cgpa}</span></div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          {canManage && <AtRiskCard students={students} records={semRecords} />}
        </div>

        <aside className="dashboard-aside">
          <BranchBreakdown items={branchBreakdown} />
          {canManage && <DepartmentCgpaCard students={students} />}
          <section className="card dashboard-panel">
            <div className="panel-header"><h2>Workspace Tools</h2></div>
            <div className="quick-tools">
              <Link to="/battle" className="quick-tool-link"><Swords size={18} className="quick-tool-icon" /><div><span className="quick-tool-title">Battle Mode</span><span className="quick-tool-desc">Compare two students side by side</span></div></Link>
              <Link to="/career" className="quick-tool-link"><Compass size={18} className="quick-tool-icon" /><div><span className="quick-tool-title">Career Predictor</span><span className="quick-tool-desc">Role fit and skill gap analysis</span></div></Link>
              <Link to="/teammates" className="quick-tool-link"><UserPlus size={18} className="quick-tool-icon" /><div><span className="quick-tool-title">Teammate Finder</span><span className="quick-tool-desc">Match students to a project idea</span></div></Link>
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
}

export default Dashboard;
