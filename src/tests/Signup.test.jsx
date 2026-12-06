/*
 * UI tests for Signup page allowing Student, User, and Admin account creation.
 * Course concept: React Testing Library, radio selection, form submission redirect.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import Signup from '../pages/Signup.jsx';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('Signup page', () => {
  it('allows creating an Admin account and hides roll number field for Admin', async () => {
    render(
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/signup']}>
            <Routes>
              <Route path="/signup" element={<Signup />} />
              <Route path="/dashboard" element={<div>Admin Dashboard</div>} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    );

    expect(screen.getByLabelText(/Roll no\./i)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Admin'));
    expect(screen.queryByLabelText(/Roll no\./i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Faculty Owner' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'faculty@nodus.local' } });
    fireEvent.change(screen.getByLabelText(/^Password/i, { selector: 'input' }), {
      target: { value: 'KiteRiver#2026' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirm password/i, { selector: 'input' }), {
      target: { value: 'KiteRiver#2026' },
    });

    const submitBtn = screen.getByRole('button', { name: 'Create account' });
    expect(submitBtn).toBeEnabled();
    fireEvent.click(submitBtn);

    expect(await screen.findByText('Admin Dashboard')).toBeInTheDocument();
  });
});
