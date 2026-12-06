/*
 * Controlled select dropdown component with label and error support.
 * Course concept: Controlled inputs, rendering lists with .map().
 */
import '../styles/Select.css';

function Select({
  id,
  label,
  value,
  onChange,
  onBlur,
  options,
  placeholder = '',
  error = '',
  required = false,
}) {
  return (
    <div className="select-group">
      {label && (
        <label htmlFor={id} className="select-label">
          {label}
          {required && <span className="select-required"> *</span>}
        </label>
      )}
      <select
        id={id}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        required={required}
        aria-invalid={Boolean(error)}
        className={error ? 'select-field select-field-error' : 'select-field'}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className="select-error-text" role="alert">{error}</span>}
    </div>
  );
}

export default Select;
