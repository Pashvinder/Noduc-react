/*
 * Memoized card component displaying a student summary and optional admin actions.
 * Course concept: React.memo, Flexbox, conditional rendering for role-based UI.
 */
import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import MoodTag from './MoodTag.jsx';
import Button from './Button.jsx';
import '../styles/StudentCard.css';

function StudentCard({ student, isAdmin = false, onEdit, onDelete }) {
  return (
    <article className="student-card">
      <div className="student-card-top">
        <div>
          <h2 className="student-card-name">
            <Link to={`/students/${student.id}`}>{student.name}</Link>
          </h2>
          <p className="student-card-roll">{student.rollNo}</p>
        </div>
        <MoodTag mood={student.mood} />
      </div>

      <div className="student-card-meta">
        <span>{student.branch}</span>
        <span>Sem {student.semester}</span>
        <span className="student-card-cgpa">CGPA {student.cgpa}</span>
      </div>

      <div className="student-card-actions">
        <Link to={`/students/${student.id}`} className="student-card-link">
          View Profile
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
