/*
 * UI tests for PasswordField checklist updates and submit gate until rules pass.
 * Course concept: React Testing Library, user typing simulation, form validation UI.
 */
import { useState } from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import PasswordField from '../components/auth/PasswordField.jsx';
import { checkPassword } from '../utils/passwordValidator.js';

afterEach(() => {
  cleanup();
});

function PasswordFormHarness() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const check = checkPassword(password, {
    email: 'aarav@chitkara.edu.in',
    fullName: 'Aarav Sharma',
  });
  const canSubmit = check.allPassed && confirm === password;

  return (
    <form>
      <PasswordField
        value={password}
        onChange={setPassword}
        email="aarav@chitkara.edu.in"
        fullName="Aarav Sharma"
        showConfirm
        confirmValue={confirm}
        onConfirmChange={setConfirm}
      />
      <button type="submit" disabled={!canSubmit}>
        Create account
      </button>
    </form>
  );
}

describe('PasswordField', () => {
  it('updates checklist on typing and keeps submit disabled until all rules and confirm pass', () => {
    render(<PasswordFormHarness />);
    const pwdInput = screen.getByLabelText(/^Password/i, { selector: 'input' });
    const confirmInput = screen.getByLabelText(/^Confirm password/i, { selector: 'input' });
    const submitBtn = screen.getByRole('button', { name: 'Create account' });

    expect(submitBtn).toBeDisabled();
    expect(screen.getByText('Strength: Weak')).toBeInTheDocument();

    fireEvent.change(pwdInput, { target: { value: 'weak' } });
    expect(submitBtn).toBeDisabled();

    fireEvent.change(pwdInput, { target: { value: 'KiteRiver#2026' } });
    expect(screen.getByText('Strength: Strong')).toBeInTheDocument();
    expect(submitBtn).toBeDisabled();

    fireEvent.change(confirmInput, { target: { value: 'Wrong#2026' } });
    expect(screen.getByText("Passwords don't match")).toBeInTheDocument();
    expect(submitBtn).toBeDisabled();

    fireEvent.change(confirmInput, { target: { value: 'KiteRiver#2026' } });
    expect(screen.getByText('Passwords match')).toBeInTheDocument();
    expect(submitBtn).toBeEnabled();
  });

  it('toggles password visibility via show/hide button', () => {
    render(<PasswordFormHarness />);
    const pwdInput = screen.getByLabelText(/^Password/i, { selector: 'input' });
    expect(pwdInput).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByLabelText('Show password'));
    expect(pwdInput).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByLabelText('Hide password'));
    expect(pwdInput).toHaveAttribute('type', 'password');
  });
});
