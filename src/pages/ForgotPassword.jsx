/*
 * Forgot password page sending a Supabase reset email with uniform privacy message.
 * Course concept: Controlled input, async error handling, privacy-preserving feedback.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import Logo from '../components/Logo.jsx';
import '../styles/Login.css';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { sendResetEmail } = useAuth();

  async function handleSubmit(event) {
    event.preventDefault();
    if (!email.trim()) {
      setErrorMessage('Email required');
      return;
    }
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      await sendResetEmail(email.trim());
    } catch {
      // Never leak whether the email exists.
    } finally {
      setIsSubmitting(false);
      setSubmitted(true);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <header className="login-header">
          <Link to="/" className="login-brand-row" aria-label="Nodus home"><Logo size={30} /></Link>
          <h1 className="login-title">Reset password</h1>
          <p className="login-subtitle">Request a recovery link</p>
        </header>

        {submitted ? (
          <div className="login-alert login-alert-info" role="status">
            If the email exists, a link was sent
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="login-form" noValidate>
            {errorMessage && <div className="login-alert login-alert-error" role="alert">{errorMessage}</div>}
            <Input
              id="fp-email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              required
            />
            <Button type="submit" variant="primary" className="login-submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send reset link'}
            </Button>
          </form>
        )}

        <div className="login-links">
          <Link to="/login">Back to sign in</Link>
        </div>
      </section>
    </main>
  );
}

export default ForgotPassword;
