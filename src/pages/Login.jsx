/*
 * Email/password Login page without role picker and with 5-attempt client lockout.
 * Course concept: Controlled inputs, useEffect countdown timer, AuthContext signIn.
 */
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getRoleHome } from '../utils/roleHome.js';
import Input from '../components/Input.jsx';
import PasswordField from '../components/auth/PasswordField.jsx';
import Button from '../components/Button.jsx';
import Logo from '../components/Logo.jsx';
import '../styles/Login.css';

const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 30;

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [failedCount, setFailedCount] = useState(0);
  const [lockSeconds, setLockSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { role, signIn } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state && typeof location.state.from === 'string' ? location.state.from : '';

  useEffect(() => {
    if (!role) return;
    const target = from && from !== '/login' ? from : getRoleHome(role);
    navigate(target, { replace: true });
  }, [role, from, navigate]);

  useEffect(() => {
    if (lockSeconds <= 0) return undefined;
    const timer = window.setTimeout(() => {
      setLockSeconds((prev) => {
        if (prev <= 1) {
          setFailedCount(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [lockSeconds]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (lockSeconds > 0 || isSubmitting) return;

    if (!email.trim() || !password) {
      setErrorMessage('Email and password required');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);
    try {
      const res = await signIn(email.trim(), password);
      setFailedCount(0);
      if (res && res.claimFailed) {
        showToast('No matching student record', 'error');
      }
      const nextRole = res && res.profile ? res.profile.role : 'viewer';
      const target = from && from !== '/login' ? from : getRoleHome(nextRole);
      navigate(target, { replace: true });
    } catch {
      // Real rate limiting is enforced by Supabase; client lockout adds local feedback.
      const nextAttempts = failedCount + 1;
      setFailedCount(nextAttempts);
      setErrorMessage('Wrong email or password');
      if (nextAttempts >= MAX_ATTEMPTS) {
        setLockSeconds(LOCK_SECONDS);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const isLocked = lockSeconds > 0;

  return (
    <main className="login-page">
      <section className="login-card">
        <header className="login-header">
          <Link to="/" className="login-brand-row" aria-label="Nodus home">
            <Logo size={30} />
          </Link>
          <h1 className="login-title">Sign in</h1>
          <p className="login-subtitle">Nodus Student Portal</p>
        </header>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {errorMessage && (
            <div className="login-alert login-alert-error" role="alert">
              {errorMessage}
            </div>
          )}

          {isLocked && (
            <div className="login-alert login-alert-error" role="status" aria-live="polite">
              Too many attempts. Try again in {lockSeconds}s
            </div>
          )}

          <Input
            id="login-email"
            label="Email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (errorMessage) setErrorMessage('');
            }}
            placeholder="Email address"
            disabled={isLocked || isSubmitting}
            required
          />

          <PasswordField
            id="login-password"
            label="Password"
            value={password}
            onChange={(val) => {
              setPassword(val);
              if (errorMessage) setErrorMessage('');
            }}
            placeholder="Password"
            disabled={isLocked || isSubmitting}
            showRules={false}
          />

          <Button
            type="submit"
            variant="primary"
            className="login-submit"
            disabled={isSubmitting || isLocked}
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <div className="login-links">
          <Link to="/forgot-password">Forgot password?</Link>
          <Link to="/signup">Create account</Link>
        </div>
      </section>
    </main>
  );
}

export default Login;
