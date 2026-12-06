/*
 * Loading spinner and optional boot logo shown while async data or routes load.
 * Course concept: Async UI states, reusable feedback component.
 */
import { Loader2 } from 'lucide-react';
import Logo from './Logo.jsx';
import '../styles/Loader.css';

function Loader({ message = 'Loading...', showLogo = false }) {
  return (
    <div className="loader-box" role="status" aria-live="polite">
      {showLogo && (
        <div className="loader-brand">
          <Logo size={32} />
        </div>
      )}
      <Loader2 size={28} className="loader-spinner" />
      <p className="loader-text">{message}</p>
    </div>
  );
}

export default Loader;
