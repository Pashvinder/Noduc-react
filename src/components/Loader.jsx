/*
 * Loading spinner and message shown while async data loads.
 * Course concept: Async UI states, reusable feedback component.
 */
import { Loader2 } from 'lucide-react';
import '../styles/Loader.css';

function Loader({ message = 'Loading...' }) {
  return (
    <div className="loader-box" role="status" aria-live="polite">
      <Loader2 size={28} className="loader-spinner" />
      <p className="loader-text">{message}</p>
    </div>
  );
}

export default Loader;
