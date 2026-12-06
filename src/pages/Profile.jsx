/*
 * Student profile detail page with dynamic :id param and tabbed sections.
 * Course concept: React Router useParams, Tabs, calculated badges, conditional rendering.
 */
import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStudents } from '../context/StudentContext.jsx';
import { calculateBadges } from '../utils/badges.js';
import Avatar from '../components/Avatar.jsx';
import Tabs from '../components/Tabs.jsx';
import SkillBar from '../components/SkillBar.jsx';
import Badge from '../components/Badge.jsx';
import Timeline from '../components/Timeline.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ProfileSemestersTab from '../components/student/ProfileSemestersTab.jsx';
import NotFound from './NotFound.jsx';
import '../styles/Profile.css';

function Profile() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('skills');
  const { isAdmin } = useAuth();
  const { students } = useStudents();

  const student = students.find((item) => String(item.id) === String(id));
  const sortedSkills = useMemo(() => {
    if (!student || !Array.isArray(student.skills)) return [];
    return [...student.skills].sort((a, b) => Number(b.level) - Number(a.level));
  }, [student]);

  if (!student) {
    return <NotFound message="Student profile not found." />;
  }

  const tabs = [
    { id: 'skills', label: 'Skills' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'badges', label: 'Badges' },
    { id: 'semesters', label: 'Semesters' },
  ];
  const badges = calculateBadges(student);

  return (
    <section className="page-section">
      <div className="profile-nav">
        <Link to="/students" className="profile-back-link"><ArrowLeft size={16} /><span>Back to Students</span></Link>
        <Link to={`/wrapped/${student.id}`} state={{ from: `/students/${student.id}` }} className="profile-wrapped-link"><Sparkles size={15} /><span>Wrapped</span></Link>
      </div>

      <header className="card profile-header">
        <div className="profile-identity-wrap">
          <Avatar src={student.photo} name={student.name} size={56} />
          <div className="profile-identity">
            <h1>{student.name}</h1>
            <p className="profile-meta tabular-nums">{student.rollNo} · {student.branch} · Semester {student.semester}</p>
            <a href={`mailto:${student.email}`} className="profile-email">{student.email}</a>
          </div>
        </div>
        <div className="profile-stats">
          <div className="profile-stat-box"><span className="profile-stat-label">CGPA</span><strong className="profile-stat-value tabular-nums">{student.cgpa}</strong></div>
          <div className="profile-stat-box"><span className="profile-stat-label">Projects</span><strong className="profile-stat-value tabular-nums">{student.projects || 0}</strong></div>
          <div className="profile-stat-box"><span className="profile-stat-label">Internships</span><strong className="profile-stat-value tabular-nums">{student.internships || 0}</strong></div>
        </div>
      </header>

      <div className="card profile-tabs-card">
        <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="profile-tab-panel" role="tabpanel">
          {activeTab === 'skills' && (
            <div className="profile-skills-list">
              {sortedSkills.length === 0 ? (
                <EmptyState title="No skills yet" description="Add skills in edit." />
              ) : (
                sortedSkills.map((skill) => <SkillBar key={skill.name} name={skill.name} level={skill.level} />)
              )}
            </div>
          )}

          {activeTab === 'timeline' && <Timeline entries={student.timeline} />}

          {activeTab === 'badges' && (
            <div className="profile-badges-list">
              {badges.length === 0 ? (
                <EmptyState title="No badges yet" description="Earned from CGPA or hackathons." />
              ) : (
                badges.map((badge) => <Badge key={badge.id} label={badge.label} tone={badge.tone} />)
              )}
            </div>
          )}

          {activeTab === 'semesters' && (
            <ProfileSemestersTab studentId={student.id} student={student} allowEdit={isAdmin} />
          )}
        </div>
      </div>
    </section>
  );
}

export default Profile;
