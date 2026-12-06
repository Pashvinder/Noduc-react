/*
 * Reset password page enforcing PasswordField rules before calling updatePassword.
 * Course concept: Controlled validation, AuthContext updatePassword, React Router redirect.
 */
import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { checkPassword } from '../utils/passwordValidator.js';
import PasswordField from '../components/auth/PasswordField.jsx';
import Button from '../components/Button.jsx';
import Logo from '../components/Logo.jsx';
import '../styles/Login.css';

function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, profile, updatePassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const email = user ? user.email : '';
  const fullName = profile ? profile.full_name : '';
  const pwdCheck = useMemo(() => checkPassword(password, { email, fullName }), [password, email, fullName]);
  const canSubmit = pwdCheck.allPassed && password === confirmPassword && !isSubmitting;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canSubmit) return;
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      await updatePassword(password);
      showToast('Password updated');
      navigate('/login', { replace: true });
    } catch (error) {
      setErrorMessage(error.message || 'Could not update password');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <header className="login-header">
          <Link to="/" className="login-brand-row" aria-label="Nodus home"><Logo size={30} /></Link>
          <h1 className="login-title">New password</h1>
          <p className="login-subtitle">Choose a strong password</p>
        </header>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {errorMessage && <div className="login-alert login-alert-error" role="alert">{errorMessage}</div>}
          <PasswordField
            id="rp-password"
            label="New password"
            value={password}
            onChange={setPassword}
            email={email}
            fullName={fullName}
            showConfirm
            confirmValue={confirmPassword}
            onConfirmChange={setConfirmPassword}
          />
          <Button type="submit" variant="primary" className="login-submit" disabled={!canSubmit}>
            {isSubmitting ? 'Updating...' : 'Update password'}
          </Button>
        </form>

        <div className="login-links">
          <Link to="/login">Back to sign in</Link>
        </div>
      </section>
    </main>
  );
}

export default ResetPassword;
