/*
 * Controlled text/number input component with accessible label and error message.
 * Course concept: Controlled inputs, props, semantic HTML labels.
 */
import '../styles/Input.css';

function Input({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder = '',
  helperText = '',
  error = '',
  required = false,
  disabled = false,
  min,
  max,
  step,
  inputRef,
}) {
  return (
    <div className="input-group">
      {label && (
        <label htmlFor={id} className="input-label">
          {label}
          {required && <span className="input-required"> *</span>}
        </label>
      )}
      <input
        ref={inputRef}
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : helperText ? `${id}-help` : undefined}
        className={error ? 'input-field input-field-error' : 'input-field'}
      />
      {helperText && !error && (
        <span id={`${id}-help`} className="input-helper-text">{helperText}</span>
      )}
      {error && (
        <span id={`${id}-error`} className="input-error-text" role="alert">{error}</span>
      )}
    </div>
  );
}

export default Input;
