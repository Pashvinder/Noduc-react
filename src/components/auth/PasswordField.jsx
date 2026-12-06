/*
 * Password input with show/hide toggle, live strength meter, checklist, and confirm match.
 * Course concept: Controlled inputs, accessible toggles, derived validation UI.
 */
import { useState, useMemo } from 'react';
import { Eye, EyeOff, Check, X } from 'lucide-react';
import { checkPassword } from '../../utils/passwordValidator.js';
import PasswordRulesList from './PasswordRulesList.jsx';
import '../../styles/PasswordField.css';

function PasswordField({
  id = 'password',
  label = 'Password',
  value,
  onChange,
  email = '',
  fullName = '',
  placeholder = 'Password',
  required = true,
  disabled = false,
  showRules = true,
  showConfirm = false,
  confirmId = 'confirm-password',
  confirmLabel = 'Confirm password',
  confirmValue = '',
  onConfirmChange,
}) {
  const [visible, setVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  const checkResult = useMemo(
    () => checkPassword(value, { email, fullName }),
    [value, email, fullName]
  );

  const hasConfirm = String(confirmValue).length > 0;
  const isMatch = hasConfirm && confirmValue === value;

  return (
    <div className="pwd-field-block">
      <div className="input-group">
        <label htmlFor={id} className="input-label">
          {label}
          {required && <span className="input-required"> *</span>}
        </label>
        <div className="pwd-input-wrap">
          <input
            id={id}
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            autoComplete={showRules ? 'new-password' : 'current-password'}
            className="input-field pwd-input"
          />
          <button
            type="button"
            className="pwd-toggle-btn"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </div>

      {showRules && (
        <PasswordRulesList checkResult={checkResult} hasInput={String(value).length > 0} />
      )}

      {showConfirm && (
        <div className="input-group">
          <label htmlFor={confirmId} className="input-label">
            {confirmLabel}
            {required && <span className="input-required"> *</span>}
          </label>
          <div className="pwd-input-wrap">
            <input
              id={confirmId}
              type={confirmVisible ? 'text' : 'password'}
              value={confirmValue}
              onChange={(event) => onConfirmChange && onConfirmChange(event.target.value)}
              placeholder="Confirm password"
              required={required}
              autoComplete="new-password"
              className="input-field pwd-input"
            />
            <button
              type="button"
              className="pwd-toggle-btn"
              onClick={() => setConfirmVisible((prev) => !prev)}
              aria-label={confirmVisible ? 'Hide confirm password' : 'Show confirm password'}
            >
              {confirmVisible ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {hasConfirm && (
            <span
              className={isMatch ? 'pwd-match pwd-match-ok' : 'pwd-match pwd-match-no'}
              aria-live="polite"
            >
              {isMatch ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
              <span>{isMatch ? 'Passwords match' : "Passwords don't match"}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default PasswordField;
