/*
 * Live password strength meter and validation rule checklist for auth forms.
 * Course concept: Accessible live regions (aria-live), list rendering, semantic tokens.
 */
import { Check, X } from 'lucide-react';

function getStrengthClass(strength) {
  if (strength === 'Strong') return 'pwd-strength-strong';
  if (strength === 'Good') return 'pwd-strength-good';
  if (strength === 'Fair') return 'pwd-strength-fair';
  return 'pwd-strength-weak';
}

function PasswordRulesList({ checkResult, hasInput }) {
  const { rules, strength, score } = checkResult;
  const barWidth = hasInput ? Math.max(8, score) : 0;
  const strengthClass = getStrengthClass(strength);

  return (
    <div className="pwd-rules-wrap">
      <div className="pwd-strength-row">
        <div className="pwd-strength-track" aria-hidden="true">
          <div
            className={`pwd-strength-fill ${strengthClass}`}
            style={{ width: `${barWidth}%` }}
          />
        </div>
        <span className={`pwd-strength-text ${strengthClass}`} aria-live="polite">
          Strength: {hasInput ? strength : 'Weak'}
        </span>
      </div>

      <ul className="pwd-rules-list" aria-label="Requirement checklist">
        {rules.map((rule) => (
          <li
            key={rule.id}
            className={rule.passed ? 'pwd-rule pwd-rule-pass' : 'pwd-rule pwd-rule-fail'}
          >
            {rule.passed ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <X size={14} aria-hidden="true" />
            )}
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PasswordRulesList;
