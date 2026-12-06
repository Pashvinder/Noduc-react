/*
 * Semester Wrapped summary card for an individual student.
 * Course concept: React Router useParams, computed summary stats.
 */
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { useStudents } from '../context/StudentContext.jsx';
import { calculateBadges } from '../utils/badges.js';
import Badge from '../components/Badge.jsx';
import MoodTag from '../components/MoodTag.jsx';
import SkillBar from '../components/SkillBar.jsx';
import Button from '../components/Button.jsx';
import NotFound from './NotFound.jsx';
import '../styles/Wrapped.css';

function Wrapped() {
  const { id } = useParams();
  const { students } = useStudents();

  const student = students.find((item) => String(item.id) === String(id));

  if (!student) {
    return <NotFound message="Student not found for Semester Wrapped." />;
  }

  const badges = calculateBadges(student);
  const skills = Array.isArray(student.skills)
    ? [...student.skills].sort((a, b) => Number(b.level) - Number(a.level))
    : [];
  const topSkills = skills.slice(0, 3);

  return (
    <section className="page-section">
      <div className="wrapped-nav">
        <Link to={`/students/${student.id}`} className="wrapped-back-link">
          <ArrowLeft size={16} />
          <span>Back to Profile</span>
        </Link>
        <Button variant="secondary" size="small" onClick={() => window.print()}>
          <Printer size={15} />
          <span>Print Summary</span>
        </Button>
      </div>

      <article className="wrapped-card">
        <header className="wrapped-header">
          <span className="wrapped-kicker">Semester {student.semester} Summary</span>
          <h1>{student.name}</h1>
          <p className="wrapped-sub tabular-nums">
            {student.branch} · {student.rollNo}
          </p>
        </header>

        <div className="wrapped-grid">
          <div className="wrapped-stat">
            <span className="wrapped-label">Current CGPA</span>
            <strong className="wrapped-value tabular-nums">{student.cgpa}</strong>
          </div>
          <div className="wrapped-stat">
            <span className="wrapped-label">Skills Tracked</span>
            <strong className="wrapped-value tabular-nums">{skills.length}</strong>
          </div>
          <div className="wrapped-stat">
            <span className="wrapped-label">Projects Shipped</span>
            <strong className="wrapped-value tabular-nums">{student.projects || 0}</strong>
          </div>
        </div>

        {topSkills.length > 0 && (
          <div className="wrapped-skills">
            <span className="wrapped-label">Top Skills</span>
            <div className="wrapped-skills-list">
              {topSkills.map((skill) => (
                <SkillBar key={skill.name} name={skill.name} level={skill.level} />
              ))}
            </div>
          </div>
        )}

        <div className="wrapped-footer">
          <div>
            <span className="wrapped-label">Current Mood</span>
            <div className="wrapped-mood">
              <MoodTag mood={student.mood} />
            </div>
          </div>
          <div>
            <span className="wrapped-label">Badges Earned</span>
            <div className="wrapped-badges">
              {badges.length === 0 ? (
                <span className="wrapped-sub">None yet</span>
              ) : (
                badges.map((b) => <Badge key={b.id} label={b.label} tone={b.tone} />)
              )}
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}

export default Wrapped;
