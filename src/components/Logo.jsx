/*
 * Nodus brand logo with four-node N mark and optional wordmark.
 * Course concept: Reusable SVG components, props, currentColor theming.
 */
import '../styles/Logo.css';

function Logo({ markOnly = false, size = 24, className = '' }) {
  const fontSize = Math.max(16, Math.round(size * 0.8));

  return (
    <span className={`nodus-logo ${className}`.trim()}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="nodus-logo-mark"
      >
        <path d="M8 32V8l24 24V8" />
        <circle cx="8" cy="32" r="3.5" fill="currentColor" />
        <circle cx="8" cy="8" r="3.5" fill="currentColor" />
        <circle cx="32" cy="32" r="3.5" fill="currentColor" />
        <circle cx="32" cy="8" r="3.5" fill="currentColor" />
      </svg>
      {!markOnly && (
        <span className="nodus-logo-wordmark" style={{ fontSize: `${fontSize}px` }}>
          Nodus
        </span>
      )}
    </span>
  );
}

export default Logo;
