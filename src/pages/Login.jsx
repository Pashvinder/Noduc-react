/*
 * Login page with role selection (Admin or Viewer) and controlled form inputs.
 * Course concept: Controlled inputs, form validation, React Router navigation.
 */
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Input from '../components/Input.jsx';
import Select from '../components/Select.jsx';
import Button from '../components/Button.jsx';
import Logo from '../components/Logo.jsx';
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
          <Link to="/" className="login-brand-row" aria-label="Nodus home">
            <Logo size={30} />
          </Link>
          <h1 className="login-title">Sign in</h1>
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
