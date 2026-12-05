/*
 * Login page with role selection (Admin or Viewer) and controlled form inputs.
 * Course concept: Controlled inputs, form validation, React Router navigation.
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Input from '../components/Input.jsx';
import Select from '../components/Select.jsx';
import Button from '../components/Button.jsx';
import '../styles/Login.css';

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin (Full CRUD access)' },
  { value: 'viewer', label: 'Viewer (Read-only & AI tools)' },
];

function Login() {
  const [username, setUsername] = useState('');
  const [selectedRole, setSelectedRole] = useState('admin');
  const [errorMessage, setErrorMessage] = useState('');
  const { role, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (role) {
      navigate('/', { replace: true });
    }
  }, [role, navigate]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!username.trim()) {
      setErrorMessage('Please enter your name to continue.');
      return;
    }
    setErrorMessage('');
    login(selectedRole, username.trim());
    navigate('/', { replace: true });
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <header className="login-header">
          <h1 className="login-title">Nodus</h1>
          <p className="login-subtitle">Student Profile Management System</p>
        </header>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          <Input
            id="login-username"
            label="Your Name"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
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

          <Button type="submit" variant="primary" className="login-submit">
            Sign In
          </Button>
        </form>
      </section>
    </main>
  );
}

export default Login;
