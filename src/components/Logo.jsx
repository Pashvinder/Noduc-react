/*
 * Nodus brand logo using the student-and-book mark and optional wordmark.
 * Course concept: Reusable brand component, props, dark-mode CSS filter adaptation.
 */
import logoMark from '../assets/logo_main.png';
import '../styles/Logo.css';

function Logo({ markOnly = false, size = 24, className = '' }) {
  const fontSize = Math.max(16, Math.round(size * 0.8));

  return (
    <span className={`nodus-logo ${className}`.trim()}>
      <img
        src={logoMark}
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        className="nodus-logo-mark"
      />
      {!markOnly && (
        <span className="nodus-logo-wordmark" style={{ fontSize: `${fontSize}px` }}>
          Nodus
        </span>
      )}
    </span>
  );
}

export default Logo;
