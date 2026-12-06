/*
 * Rule-based alert cards and unlinked-student notice for student views.
 * Course concept: Conditional rendering, non-color-only icons, reusable alerts.
 */
import { AlertTriangle, Info, AlertOctagon } from 'lucide-react';
import EmptyState from '../EmptyState.jsx';

export function UnlinkedStudentNotice() {
  return (
    <section className="page-section">
      <EmptyState
        title="Account not linked"
        description="Contact admin to link your roll number to a student record."
      />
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
