/*
 * Admin Users page for managing user roles and linking student accounts.
 * Course concept: Admin role management, sorting unlinked accounts first, safety guards.
 */
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStudents } from '../context/StudentContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { listAllProfiles, updateUserProfile } from '../services/profileService.js';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import UserAccountRow from '../components/admin/UserAccountRow.jsx';
import '../styles/AdminUsers.css';

function AdminUsers() {
  const { user, refreshProfile } = useAuth();
  const { students } = useStudents();
  const { showToast } = useToast();
  const [profiles, setProfiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [savingId, setSavingId] = useState('');

  const loadProfiles = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const list = await listAllProfiles();
      setProfiles(list);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to load users.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  const sortedProfiles = useMemo(() => {
    return [...profiles].sort((a, b) => {
      const aUnlinked = a.role === 'student' && !a.student_id ? 0 : 1;
      const bUnlinked = b.role === 'student' && !b.student_id ? 0 : 1;
      if (aUnlinked !== bUnlinked) return aUnlinked - bUnlinked;
      return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    });
  }, [profiles]);

  const adminCount = profiles.filter((p) => p.role === 'admin').length;
  const unlinkedCount = profiles.filter((p) => p.role === 'student' && !p.student_id).length;

  async function handleRoleChange(row, nextRole) {
    if (user && row.id === user.id && row.role === 'admin' && nextRole !== 'admin' && adminCount <= 1) {
      showToast('Cannot demote the last admin', 'error');
      return;
    }
    setSavingId(row.id);
    try {
      const updates = nextRole === 'student' ? { role: nextRole } : { role: nextRole, student_id: null };
      const updated = await updateUserProfile(row.id, updates);
      setProfiles((prev) => prev.map((p) => (p.id === row.id ? updated : p)));
      if (user && row.id === user.id) await refreshProfile();
      showToast('Role updated');
    } catch (err) {
      showToast(err.message || 'Update failed', 'error');
    } finally {
      setSavingId('');
    }
  }

  async function handleStudentLink(row, nextStudentId) {
    setSavingId(row.id);
    try {
      const updated = await updateUserProfile(row.id, { student_id: nextStudentId || null });
      setProfiles((prev) => prev.map((p) => (p.id === row.id ? updated : p)));
      showToast(nextStudentId ? 'Student linked' : 'Student unlinked');
    } catch (err) {
      showToast(err.message || 'Link failed', 'error');
    } finally {
      setSavingId('');
    }
  }

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1>Users</h1>
          <p className="student-portal-meta">Manage account roles and student record links</p>
        </div>
      </header>

      {unlinkedCount > 0 && (
        <div className="users-unlinked-banner" role="status">
          {unlinkedCount} unlinked student account(s) shown at top
        </div>
      )}

      {isLoading && <Loader message="Loading accounts..." />}
      {errorMessage && <ErrorMessage message={errorMessage} onRetry={loadProfiles} />}
      {!isLoading && !errorMessage && sortedProfiles.length === 0 && (
        <EmptyState title="No user accounts" description="Accounts will appear once users sign up." />
      )}

      {!isLoading && !errorMessage && sortedProfiles.length > 0 && (
        <div className="card users-table-wrap">
          <table className="users-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Role</th>
                <th scope="col">Linked Student</th>
                <th scope="col">Created</th>
              </tr>
            </thead>
            <tbody>
              {sortedProfiles.map((row) => (
                <UserAccountRow
                  key={row.id}
                  row={row}
                  students={students}
                  currentUserId={user ? user.id : ''}
                  adminCount={adminCount}
                  isSaving={savingId === row.id}
                  onRoleChange={handleRoleChange}
                  onStudentLink={handleStudentLink}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default AdminUsers;
