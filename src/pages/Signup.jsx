/*
 * Signup page for Student, User, or Admin accounts with mandatory profile picture upload.
 * Course concept: Controlled forms, conditional onboarding fields, AuthContext signUp.
 */
import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { checkPassword } from '../utils/passwordValidator.js';
import { getRoleHome } from '../utils/roleHome.js';
import Input from '../components/Input.jsx';
import PhotoUploadField from '../components/PhotoUploadField.jsx';
import PasswordField from '../components/auth/PasswordField.jsx';
import StudentSignupFields, {
  INITIAL_STUDENT_DETAILS,
  validateStudentDetails,
} from '../components/auth/StudentSignupFields.jsx';
import Button from '../components/Button.jsx';
import Logo from '../components/Logo.jsx';
import '../styles/Login.css';

const ACCOUNT_TYPES = [
  { value: 'student', label: 'Student' },
  { value: 'viewer', label: 'User' },
  { value: 'admin', label: 'Admin' },
];

function Signup() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [accountType, setAccountType] = useState('student');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [studentDetails, setStudentDetails] = useState(INITIAL_STUDENT_DETAILS);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { role, signUp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (role) navigate(getRoleHome(role), { replace: true });
  }, [role, navigate]);

  const pwdCheck = useMemo(() => checkPassword(password, { email, fullName }), [password, email, fullName]);
  const isStudentType = accountType === 'student';
  const studentValid = !isStudentType || validateStudentDetails(studentDetails);
  const hasAvatar = Boolean(avatarPreview);
  const canSubmit =
    Boolean(fullName.trim()) &&
    Boolean(email.trim()) &&
    hasAvatar &&
    studentValid &&
    pwdCheck.allPassed &&
    password === confirmPassword &&
    !isSubmitting;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!hasAvatar) {
      setErrorMessage('Profile picture is required.');
      return;
    }
    if (!canSubmit) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const res = await signUp(
        email.trim(),
        password,
        fullName.trim(),
        accountType,
        studentDetails.rollNo.trim(),
        isStudentType ? studentDetails : null,
        { avatarFile, avatarPreview }
      );
      if (res.needsConfirmation) {
        setInfoMessage('Check your email to confirm');
        return;
      }
      if (res.claimFailed) showToast('No matching student record', 'error');
      const nextRole = res.profile ? res.profile.role : accountType;
      navigate(getRoleHome(nextRole), { replace: true });
    } catch (error) {
      setErrorMessage(error.message || 'Sign up failed');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className={isStudentType ? 'login-card login-card-wide' : 'login-card'}>
        <header className="login-header">
          <Link to="/" className="login-brand-row" aria-label="Nodus home"><Logo size={30} /></Link>
          <h1 className="login-title">Create account</h1>
          <p className="login-subtitle">Join as Student, User, or Admin</p>
        </header>

        {infoMessage ? (
          <div className="login-alert login-alert-info" role="status">{infoMessage}</div>
        ) : (
          <form onSubmit={handleSubmit} className="login-form" noValidate>
            {errorMessage && <div className="login-alert login-alert-error" role="alert">{errorMessage}</div>}
            <Input id="su-name" label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full name" required />
            <Input id="su-email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" required />

            <PhotoUploadField
              inputId="su-photo"
              label="Profile picture"
              photo={avatarPreview}
              name={fullName}
              onChange={setAvatarPreview}
              onFileSelect={setAvatarFile}
              deferUpload
              required
              helperText="Required for all accounts (PNG, JPEG, or WebP, max 1 MB)"
              disabled={isSubmitting}
            />

            <fieldset className="login-type-fieldset">
              <legend className="input-label">Account type</legend>
              <div className="login-type-options">
                {ACCOUNT_TYPES.map((opt) => {
                  const selected = accountType === opt.value;
                  return (
                    <label key={opt.value} className={selected ? 'login-type-option login-type-option-active' : 'login-type-option'}>
                      <input type="radio" name="accountType" value={opt.value} checked={selected} onChange={() => setAccountType(opt.value)} />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {isStudentType && (
              <StudentSignupFields details={studentDetails} onChange={setStudentDetails} />
            )}

            <PasswordField
              id="su-password"
              value={password}
              onChange={setPassword}
              email={email}
              fullName={fullName}
              showConfirm
              confirmValue={confirmPassword}
              onConfirmChange={setConfirmPassword}
            />

            <Button type="submit" variant="primary" className="login-submit" disabled={!canSubmit}>
              {isSubmitting ? 'Creating...' : 'Create account'}
            </Button>
          </form>
        )}

        <div className="login-links">
          <span>Already registered?</span>
          <Link to="/login">Sign in</Link>
        </div>
      </section>
    </main>
  );
}

export default Signup;
