/*
 * Memoized table row for a single student with Avatar, quick-view trigger, and staff actions.
 * Course concept: React.memo, semantic HTML table cells, role-based UI guards.
 */
import { memo } from 'react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import Avatar from './Avatar.jsx';

function StudentRow({ student, isAdmin = false, canEdit = false, onView, onEdit, onDelete }) {
  const showActions = Boolean(canEdit || isAdmin);
  return (
    <tr>
      <td>
        <Avatar src={student.photo} name={student.name} size={40} />
      </td>
      <td className="col-name">
        <span className="table-student-name">{student.name}</span>
      </td>
      <td className="tabular-nums table-muted">{student.rollNo}</td>
      <td>{student.branch}</td>
      <td className="tabular-nums col-num">{student.semester}</td>
      <td className="col-action">
        <button
          type="button"
          className="table-icon-btn"
          onClick={() => onView(student)}
          aria-label="View profile"
        >
          <Eye size={16} />
        </button>
      </td>
      {showActions && (
        <td className="col-action">
          <button
            type="button"
            className="table-icon-btn"
            onClick={() => onEdit(student)}
            aria-label={`Edit ${student.name}`}
          >
            <Pencil size={16} />
          </button>
        </td>
      )}
      {showActions && (
        <td className="col-action">
          <button
            type="button"
            className="table-icon-btn table-icon-btn-danger"
            onClick={() => onDelete(student)}
            aria-label={`Delete ${student.name}`}
          >
            <Trash2 size={16} />
          </button>
        </td>
      )}
    </tr>
  );
}

export default memo(StudentRow);
