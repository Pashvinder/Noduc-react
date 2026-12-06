/*
 * Table row for a single user account on the Admin Users page.
 * Course concept: Extracted row component, role dropdown, student linking select.
 */
function UserAccountRow({ row, students, currentUserId, adminCount, isSaving, onRoleChange, onStudentLink }) {
  const isUnlinked = row.role === 'student' && !row.student_id;
  const isLastSelfAdmin = Boolean(currentUserId && row.id === currentUserId && row.role === 'admin' && adminCount <= 1);
  const label = row.full_name || row.email || 'user';

  return (
    <tr className={isUnlinked ? 'users-row-unlinked' : undefined}>
      <td>{row.full_name || 'User'}</td>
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
      <td>
        <select
          aria-label={`Linked student for ${label}`}
          className="users-inline-select"
          value={row.student_id || ''}
          disabled={isSaving || row.role !== 'student'}
          onChange={(e) => onStudentLink(row, e.target.value)}
        >
          <option value="">Unlinked</option>
          {students.map((st) => (
            <option key={st.id} value={st.id}>{st.name} ({st.rollNo})</option>
          ))}
        </select>
      </td>
      <td className="tabular-nums">
        {row.created_at ? new Date(row.created_at).toLocaleDateString('en-IN') : '-'}
      </td>
    </tr>
  );
}

export default UserAccountRow;
