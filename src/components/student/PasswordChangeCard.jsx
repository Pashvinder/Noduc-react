/*
 * Change password card reusing PasswordField rules for logged-in students.
 * Course concept: Shared password validation, async updatePassword, Toast feedback.
 */
import { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { checkPassword } from '../../utils/passwordValidator.js';
import PasswordField from '../auth/PasswordField.jsx';
import Button from '../Button.jsx';

function PasswordChangeCard() {
  const { user, profile, updatePassword } = useAuth();
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const email = user ? user.email : '';
  const fullName = profile ? profile.full_name : '';
  const pwdCheck = useMemo(() => checkPassword(password, { email, fullName }), [password, email, fullName]);
  const canSubmit = pwdCheck.allPassed && password === confirm && !saving;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canSubmit) return;
    setError('');
    setSaving(true);
    try {
      await updatePassword(password);
      setPassword('');
      setConfirm('');
      showToast('Password updated');
    } catch (err) {
      setError(err.message || 'Could not update password');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card portal-panel" noValidate>
      <h2>Change password</h2>
      {error && <div className="login-alert login-alert-error" role="alert">{error}</div>}
      <PasswordField
        id="cp-password"
        label="New password"
        value={password}
        onChange={setPassword}
        email={email}
        fullName={fullName}
        showConfirm
        confirmValue={confirm}
        onConfirmChange={setConfirm}
      />
      <div>
        <Button type="submit" variant="primary" size="small" disabled={!canSubmit}>
          {saving ? 'Updating...' : 'Update password'}
        </Button>
      </div>
    </form>
  );
}

export default PasswordChangeCard;
