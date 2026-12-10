/*
 * Admin Users page for managing user account roles.
 * Course concept: Admin role management, sorting newest accounts first, safety guards.
 */
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { listAllProfiles, updateUserProfile } from '../services/profileService.js';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import UserAccountRow from '../components/admin/UserAccountRow.jsx';
import '../styles/AdminUsers.css';

function AdminUsers() {
  const { user, refreshProfile } = useAuth();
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
    return [...profiles].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  }, [profiles]);

  const adminCount = profiles.filter((p) => p.role === 'admin').length;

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

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1>Users</h1>
          <p className="student-portal-meta">Manage account roles</p>
        </div>
      </header>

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
                <th scope="col">Created</th>
              </tr>
            </thead>
            <tbody>
              {sortedProfiles.map((row) => (
                <UserAccountRow
                  key={row.id}
                  row={row}
                  currentUserId={user ? user.id : ''}
                  adminCount={adminCount}
                  isSaving={savingId === row.id}
                  onRoleChange={handleRoleChange}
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
