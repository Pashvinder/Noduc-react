/*
 * Student profile detail page with dynamic :id param and tabbed sections.
 * Course concept: React Router useParams, Tabs, calculated badges, conditional rendering.
 */
import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useStudents } from '../context/StudentContext.jsx';
import { calculateBadges } from '../utils/badges.js';
import MoodTag from '../components/MoodTag.jsx';
import Tabs from '../components/Tabs.jsx';
import SkillBar from '../components/SkillBar.jsx';
import Badge from '../components/Badge.jsx';
import Timeline from '../components/Timeline.jsx';
import EmptyState from '../components/EmptyState.jsx';
import NotFound from './NotFound.jsx';
import '../styles/Profile.css';

const PROFILE_TABS = [
  { id: 'skills', label: 'Skills' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'badges', label: 'Badges' },
];

function getInitials(name) {
  if (!name) return '?';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function Profile() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('skills');
  const { students } = useStudents();

  const student = students.find((item) => String(item.id) === String(id));

  const sortedSkills = useMemo(() => {
    if (!student || !Array.isArray(student.skills)) return [];
    return [...student.skills].sort((a, b) => Number(b.level) - Number(a.level));
  }, [student]);

  if (!student) {
    return <NotFound message="Student profile not found." />;
  }

  const badges = calculateBadges(student);

  return (
    <section className="page-section">
      <div className="profile-nav">
        <Link to="/students" className="profile-back-link">
          <ArrowLeft size={16} />
          <span>Back to Students</span>
        </Link>
        <Link to={`/wrapped/${student.id}`} className="profile-wrapped-link">
          <Sparkles size={15} />
          <span>Semester Wrapped</span>
        </Link>
      </div>

      <header className="card profile-header">
        <div className="profile-identity-wrap">
          <span className="profile-avatar" aria-hidden="true">
            {getInitials(student.name)}
          </span>
          <div className="profile-identity">
            <h1>{student.name}</h1>
            <p className="profile-meta tabular-nums">
              {student.rollNo} · {student.branch} · Semester {student.semester}
            </p>
            <a href={`mailto:${student.email}`} className="profile-email">
              {student.email}
            </a>
          </div>
        </div>
        <div className="profile-stats">
          <div className="profile-stat-box">
            <span className="profile-stat-label">CGPA</span>
            <strong className="profile-stat-value tabular-nums">{student.cgpa}</strong>
          </div>
          <div className="profile-stat-box">
            <span className="profile-stat-label">Projects</span>
            <strong className="profile-stat-value tabular-nums">{student.projects || 0}</strong>
          </div>
          <MoodTag mood={student.mood} />
        </div>
      </header>

      <div className="card profile-tabs-card">
        <Tabs tabs={PROFILE_TABS} activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="profile-tab-panel" role="tabpanel">
          {activeTab === 'skills' && (
            <div className="profile-skills-list">
              {sortedSkills.length === 0 ? (
                <EmptyState title="No skills listed" description="Edit this student to add skills and proficiency levels." />
              ) : (
                sortedSkills.map((skill) => (
                  <SkillBar key={skill.name} name={skill.name} level={skill.level} />
                ))
              )}
            </div>
          )}

          {activeTab === 'timeline' && <Timeline entries={student.timeline} />}

          {activeTab === 'badges' && (
            <div className="profile-badges-list">
              {badges.length === 0 ? (
                <EmptyState
                  title="No badges earned yet"
                  description="Badges unlock automatically from CGPA, mood, and hackathon milestones."
                />
              ) : (
                badges.map((badge) => (
                  <Badge key={badge.id} label={badge.label} tone={badge.tone} />
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Profile;
