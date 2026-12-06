/*
 * UI tests for Signup page supporting Admin, User, and full Student onboarding.
 * Course concept: React Testing Library, conditional form fields, database auto-creation.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { getAllStudents } from '../services/studentService.js';
import Signup from '../pages/Signup.jsx';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('Signup page', () => {
  it('allows creating an Admin account and hides student fields', async () => {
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
    fireEvent.change(screen.getByLabelText(/^Password/i, { selector: 'input' }), { target: { value: 'KiteRiver#2026' } });
    fireEvent.change(screen.getByLabelText(/^Confirm password/i, { selector: 'input' }), { target: { value: 'KiteRiver#2026' } });

    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Admin Dashboard')).toBeInTheDocument();
  });

  it('collects student questions on signup and creates student record in database', async () => {
    render(
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/signup']}>
            <Routes>
              <Route path="/signup" element={<Signup />} />
              <Route path="/me" element={<div>Student Portal</div>} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    );

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Kabir Verma' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'kabir.v@chitkara.edu.in' } });
    fireEvent.change(screen.getByLabelText(/Roll no\./i), { target: { value: '2510990888' } });
    fireEvent.change(screen.getByLabelText(/Department/i), { target: { value: 'CSE' } });
    fireEvent.change(screen.getByLabelText(/Semester/i), { target: { value: '3' } });
    fireEvent.change(screen.getByLabelText(/Current CGPA/i), { target: { value: '8.9' } });
    fireEvent.change(screen.getByLabelText(/Attendance %/i), { target: { value: '91' } });
    fireEvent.change(screen.getByLabelText(/^Password/i, { selector: 'input' }), { target: { value: 'KiteRiver#2026' } });
    fireEvent.change(screen.getByLabelText(/^Confirm password/i, { selector: 'input' }), { target: { value: 'KiteRiver#2026' } });

    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Student Portal')).toBeInTheDocument();

    const students = await getAllStudents();
    const created = students.find((s) => s.rollNo === '2510990888');
    expect(created).toBeDefined();
    expect(created.name).toBe('Kabir Verma');
    expect(created.cgpa).toBe(8.9);
  });
});
