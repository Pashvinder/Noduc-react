/*
 * Error banner with optional retry action for failed async operations.
 * Course concept: Error state handling, conditional rendering, callback props.
 */
import { AlertCircle } from 'lucide-react';
import Button from './Button.jsx';
import '../styles/ErrorMessage.css';

function ErrorMessage({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="error-box" role="alert">
      <div className="error-content">
        <AlertCircle size={20} className="error-icon" />
        <p className="error-text">{message}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" size="small" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export default ErrorMessage;
