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
  placeholder = '',
  error = '',
  required = false,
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
        placeholder={placeholder}
        required={required}
        min={min}
        max={max}
        step={step}
        aria-invalid={Boolean(error)}
        className={error ? 'input-field input-field-error' : 'input-field'}
      />
      {error && <span className="input-error-text">{error}</span>}
    </div>
  );
}

export default Input;
