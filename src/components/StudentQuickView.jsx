/*
 * Compact quick-view student profile popup with full-screen blur backdrop.
 * Course concept: Backdrop click dismissal, Escape key listener, Avatar/Badge/Score reuse.
 */
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { X, Sparkles, ArrowUpRight } from 'lucide-react';
import { calculateScore } from '../utils/score.js';
import { calculateBadges } from '../utils/badges.js';
import Avatar from './Avatar.jsx';
import SkillBar from './SkillBar.jsx';
import Badge from './Badge.jsx';
import '../styles/StudentQuickView.css';

function StudentQuickView({ student, onClose }) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!student) return undefined;

    if (closeBtnRef.current) closeBtnRef.current.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [student, onClose]);

  if (!student) {
    return null;
  }

  const badges = calculateBadges(student);
  const skills = Array.isArray(student.skills)
    ? [...student.skills].sort((a, b) => Number(b.level) - Number(a.level)).slice(0, 4)
    : [];
  const score = calculateScore(student);

  return (
    <div
      className="quick-view-backdrop"
      data-testid="quick-view-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="quick-view-card">
        <div className="quick-view-header">
          <div className="quick-view-identity">
            <Avatar src={student.photo} name={student.name} size={56} />
            <div>
              <h2 id="quick-view-title" className="quick-view-name">{student.name}</h2>
              <p className="quick-view-meta tabular-nums">
                {student.rollNo} · {student.branch} · Sem {student.semester}
              </p>
              <a href={`mailto:${student.email}`} className="quick-view-email">{student.email}</a>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="quick-view-close"
            onClick={onClose}
            aria-label="Close profile preview"
          >
            <X size={18} />
          </button>
        </div>

        <div className="quick-view-stats">
          <div className="quick-view-stat"><span className="quick-view-label">CGPA</span><strong className="tabular-nums">{student.cgpa}</strong></div>
          <div className="quick-view-stat"><span className="quick-view-label">Projects</span><strong className="tabular-nums">{student.projects || 0}</strong></div>
          <div className="quick-view-stat"><span className="quick-view-label">Internships</span><strong className="tabular-nums">{student.internships || 0}</strong></div>
          <div className="quick-view-stat"><span className="quick-view-label">Score</span><strong className="tabular-nums">{score} / 10</strong></div>
        </div>

        {skills.length > 0 && (
          <div className="quick-view-section">
            <span className="quick-view-label">Top Skills</span>
            <div className="quick-view-skills">
              {skills.map((skill) => <SkillBar key={skill.name} name={skill.name} level={skill.level} />)}
            </div>
          </div>
        )}

        {badges.length > 0 && (
          <div className="quick-view-badges">
            {badges.map((badge) => <Badge key={badge.id} label={badge.label} tone={badge.tone} />)}
          </div>
        )}

        <div className="quick-view-actions">
          <Link to={`/wrapped/${student.id}`} state={{ from: '/students' }} className="quick-view-link" onClick={onClose}>
            <Sparkles size={14} /><span>Wrapped</span>
          </Link>
          <Link to={`/students/${student.id}`} className="quick-view-link quick-view-link-primary" onClick={onClose}>
            <span>Full Profile</span><ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default StudentQuickView;
