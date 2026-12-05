/*
 * Toast notification banner for displaying success or error feedback.
 * Course concept: Conditional rendering, ARIA live region.
 */
import { X } from 'lucide-react';
import '../styles/Toast.css';

function Toast({ toast, onClose }) {
  if (!toast) {
    return null;
  }

  return (
    <div
      className={`toast-banner toast-${toast.type}`}
      role="status"
      aria-live="polite"
    >
      <span>{toast.message}</span>
      <button
        type="button"
        className="toast-close"
        onClick={onClose}
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export default Toast;
