/*
 * Rule-based alert cards and self-service onboarding card for unlinked students.
 * Course concept: Conditional rendering, non-color-only icons, reusable onboarding.
 */
import { useState } from 'react';
import { AlertTriangle, Info, AlertOctagon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Button from '../Button.jsx';
import StudentSignupFields, {
  INITIAL_STUDENT_DETAILS,
  validateStudentDetails,
} from '../auth/StudentSignupFields.jsx';
import '../../styles/Login.css';

export function UnlinkedStudentNotice() {
  const { completeStudentProfile } = useAuth();
  const { showToast } = useToast();
  const [details, setDetails] = useState(INITIAL_STUDENT_DETAILS);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const canSave = validateStudentDetails(details) && !saving;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canSave) return;
    setError('');
    setSaving(true);
    try {
      await completeStudentProfile(details);
      showToast('Student profile created');
    } catch (err) {
      setError(err.message || 'Could not create profile');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="page-section">
      <form onSubmit={handleSubmit} className="card portal-panel" noValidate>
        <div>
          <h1>Complete your student profile</h1>
          <p className="student-portal-meta">Enter your Roll No. to link your student profile. Academic credentials and marks are managed by Admin or User.</p>
        </div>
        {error && <div className="login-alert login-alert-error" role="alert">{error}</div>}
        <StudentSignupFields details={details} onChange={setDetails} />
        <div>
          <Button type="submit" variant="primary" size="small" disabled={!canSave}>
            {saving ? 'Saving...' : 'Create profile'}
          </Button>
        </div>
      </form>
    </section>
  );
}

export function AlertsStrip({ alerts = [] }) {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="alerts-stack" aria-label="Academic alerts">
      {alerts.map((alert) => {
        let Icon = Info;
        let cls = 'alert-card alert-card-info';
        if (alert.type === 'danger') {
          Icon = AlertOctagon;
          cls = 'alert-card alert-card-danger';
        } else if (alert.type === 'warning') {
          Icon = AlertTriangle;
          cls = 'alert-card alert-card-warning';
        }
        return (
          <div key={alert.id} className={cls} role="status">
            <Icon size={18} aria-hidden="true" />
            <div>
              <strong>{alert.title}: </strong>
              <span>{alert.message}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
