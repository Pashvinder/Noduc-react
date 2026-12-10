/*
 * Account settings page for Admin and User (Viewer) roles to manage profile photo and password.
 * Course concept: Role-aware profile management, PhotoUploadField, AuthContext avatar sync.
 */
import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getRoleLabel } from '../utils/roleHome.js';
import PhotoUploadField from '../components/PhotoUploadField.jsx';
import Button from '../components/Button.jsx';
import PasswordChangeCard from '../components/student/PasswordChangeCard.jsx';
import '../styles/StudentProfileEdit.css';

function AccountSettings() {
  const { role, profile, user, updateMyAvatar } = useAuth();
  const { showToast } = useToast();
  const [avatarUrl, setAvatarUrl] = useState(profile ? profile.avatar_url || '' : '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setAvatarUrl(profile ? profile.avatar_url || '' : '');
  }, [profile]);

  if (role === 'student') {
    return <Navigate to="/me/profile" replace />;
  }

  async function handleSavePhoto() {
    setIsSaving(true);
    try {
      await updateMyAvatar(avatarUrl);
      showToast('Profile picture saved');
    } catch (err) {
      showToast(err.message || 'Save failed', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  const accountName = (profile && profile.full_name) || (user && user.email) || 'User';
  const accountEmail = (profile && profile.email) || (user && user.email) || '-';
  const created = profile && profile.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-IN')
    : '-';

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1>My Profile</h1>
          <p className="student-portal-meta">Manage your profile picture and password</p>
        </div>
        <Button variant="primary" size="small" onClick={handleSavePhoto} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save photo'}
        </Button>
      </header>

      <section className="card portal-panel">
        <h2>Account details</h2>
        <div className="readonly-grid">
          <div className="readonly-item">
            <span className="readonly-label">Name</span>
            <strong>{accountName}</strong>
          </div>
          <div className="readonly-item">
            <span className="readonly-label">Email</span>
            <strong>{accountEmail}</strong>
          </div>
          <div className="readonly-item">
            <span className="readonly-label">Role</span>
            <strong>{getRoleLabel(role)}</strong>
          </div>
          <div className="readonly-item">
            <span className="readonly-label">Joined</span>
            <strong className="tabular-nums">{created}</strong>
          </div>
        </div>
      </section>

      <section className="card portal-panel">
        <div className="panel-header">
          <h2>Profile picture</h2>
          <Button variant="secondary" size="small" onClick={handleSavePhoto} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save photo'}
          </Button>
        </div>
        <PhotoUploadField
          inputId="acc-photo"
          label="Profile picture"
          photo={avatarUrl}
          name={accountName}
          onChange={setAvatarUrl}
          disabled={isSaving}
          helperText="PNG, JPEG, or WebP (max 1 MB)"
        />
      </section>

      <PasswordChangeCard />
    </section>
  );
}

export default AccountSettings;
