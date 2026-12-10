/*
 * Table row for a single user account on the Admin Users page.
 * Course concept: Extracted row component, Avatar display, inline role dropdown.
 */
import Avatar from '../Avatar.jsx';

function UserAccountRow({ row, currentUserId, adminCount, isSaving, onRoleChange }) {
  const isLastSelfAdmin = Boolean(currentUserId && row.id === currentUserId && row.role === 'admin' && adminCount <= 1);
  const label = row.full_name || row.email || 'user';

  return (
    <tr>
      <td>
        <div className="users-name-cell">
          <Avatar src={row.avatar_url} name={label} size={32} />
          <span>{row.full_name || 'User'}</span>
        </div>
      </td>
      <td>{row.email || '-'}</td>
      <td>
        <select
          aria-label={`Role for ${label}`}
          className="users-inline-select"
          value={row.role}
          disabled={isSaving}
          onChange={(e) => onRoleChange(row, e.target.value)}
        >
          <option value="admin">Admin</option>
          <option value="viewer">User</option>
          <option value="student">Student</option>
        </select>
        {isLastSelfAdmin && <span className="goal-note"> (Last admin)</span>}
      </td>
      <td className="tabular-nums">
        {row.created_at ? new Date(row.created_at).toLocaleDateString('en-IN') : '-'}
      </td>
    </tr>
  );
}

export default UserAccountRow;
