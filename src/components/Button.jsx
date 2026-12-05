/*
 * Reusable button component with variant and size options.
 * Course concept: Reusable UI, props destructuring, children composition.
 */
import '../styles/Button.css';

function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'medium',
  disabled = false,
  ariaLabel,
  className = '',
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`btn btn-${variant} btn-${size} ${className}`.trim()}
    >
      {children}
    </button>
  );
}

export default Button;
