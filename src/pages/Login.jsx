/*
 * Login page with role selection (Admin or Viewer) and controlled form inputs.
 * Course concept: Controlled inputs, form validation, React Router navigation.
 */
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Input from '../components/Input.jsx';
import Select from '../components/Select.jsx';
import Button from '../components/Button.jsx';
import '../styles/Login.css';

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin (Full CRUD access)' },
  { value: 'viewer', label: 'Viewer (Read-only & AI tools)' },
];

function getRedirectPath(locationState) {
  const from = locationState && locationState.from;
  if (typeof from === 'string' && from.startsWith('/') && from !== '/login') {
    return from;
  }
  return '/dashboard';
}

function Login() {
  const [username, setUsername] = useState('');
  const [selectedRole, setSelectedRole] = useState('admin');
  const [errorMessage, setErrorMessage] = useState('');
  const { role, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = getRedirectPath(location.state);

  useEffect(() => {
    if (role) {
      navigate(redirectTarget, { replace: true });
    }
  }, [role, navigate, redirectTarget]);

  function validateName(value) {
    if (!value.trim()) {
      setErrorMessage('Enter your name to sign in.');
      return false;
    }
    setErrorMessage('');
    return true;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validateName(username)) {
      return;
    }
    login(selectedRole, username.trim());
    navigate(redirectTarget, { replace: true });
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <header className="login-header">
          <div className="login-brand-row">
            <svg
              className="login-logo-mark"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="6" cy="12" r="3" fill="currentColor" />
              <circle cx="18" cy="6" r="3" fill="currentColor" />
              <circle cx="18" cy="18" r="3" fill="currentColor" />
              <path d="M8.7 10.7L15.3 7.3M8.7 13.3L15.3 16.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <h1 className="login-title">Nodus</h1>
          </div>
          <p className="login-subtitle">Student Profile Management System</p>
        </header>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          <Input
            id="login-username"
            label="Your Name"
            value={username}
            onChange={(event) => {
              setUsername(event.target.value);
              if (errorMessage && event.target.value.trim()) setErrorMessage('');
            }}
            onBlur={() => validateName(username)}
            placeholder="e.g. Pashvinder"
            error={errorMessage}
            required
          />

          <Select
            id="login-role"
            label="Role"
            value={selectedRole}
            onChange={(event) => setSelectedRole(event.target.value)}
            options={ROLE_OPTIONS}
            required
          />

          <p className="login-role-note">
            {selectedRole === 'admin'
              ? 'Admin can add, edit, import CSV, and delete student records.'
              : 'Viewer can browse profiles, Battle Mode, Career Predictor, and Teammate Finder.'}
          </p>

          <Button type="submit" variant="primary" className="login-submit">
            Sign In
          </Button>
        </form>
      </section>
    </main>
  );
}

export default Login;
