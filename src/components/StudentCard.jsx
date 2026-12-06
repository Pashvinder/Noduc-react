/*
 * Memoized card component displaying a student summary and optional admin actions.
 * Course concept: React.memo, Flexbox, conditional rendering for role-based UI.
 */
import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2, ArrowUpRight } from 'lucide-react';
import MoodTag from './MoodTag.jsx';
import Button from './Button.jsx';
import '../styles/StudentCard.css';

function getInitials(name) {
  if (!name) return '?';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function StudentCard({ student, isAdmin = false, onEdit, onDelete }) {
  return (
    <article className="student-card">
      <div className="student-card-top">
        <div className="student-card-identity">
          <span className="student-card-avatar" aria-hidden="true">
            {getInitials(student.name)}
          </span>
          <div className="student-card-heading">
            <h2 className="student-card-name">
              <Link to={`/students/${student.id}`}>{student.name}</Link>
            </h2>
            <p className="student-card-roll tabular-nums">{student.rollNo}</p>
          </div>
        </div>
        <MoodTag mood={student.mood} />
      </div>

      <div className="student-card-meta">
        <span className="student-card-chip">{student.branch}</span>
        <span className="student-card-chip">Sem {student.semester}</span>
        <span className="student-card-cgpa tabular-nums">CGPA {student.cgpa}</span>
      </div>

      <div className="student-card-actions">
        <Link to={`/students/${student.id}`} className="student-card-link">
          <span>View Profile</span>
          <ArrowUpRight size={15} />
        </Link>
        {isAdmin && (
          <div className="student-card-admin-btns">
            <Button
              variant="secondary"
              size="small"
              onClick={() => onEdit(student)}
              ariaLabel={`Edit ${student.name}`}
            >
              <Pencil size={14} />
            </Button>
            <Button
              variant="danger"
              size="small"
              onClick={() => onDelete(student)}
              ariaLabel={`Delete ${student.name}`}
            >
              <Trash2 size={14} />
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}

export default memo(StudentCard);
