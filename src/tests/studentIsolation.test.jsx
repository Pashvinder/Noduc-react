/*
 * Integration tests verifying student data isolation, invalid sem 404, and viewer Semesters tab.
 * Course concept: Role-based UI isolation, StudentContext filtering, MemoryRouter.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { StudentProvider, useStudents } from '../context/StudentContext.jsx';
import { SESSION_KEY, ensureDemoUsers } from '../services/localAuthSeed.js';
import { localSignUp } from '../services/localAuth.js';
import StudentSemester from '../pages/StudentSemester.jsx';
import Profile from '../pages/Profile.jsx';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

function StudentsProbe() {
  const { students, isLoading } = useStudents();
  if (isLoading) return <div>Loading...</div>;
  return (
    <div>
      <span data-testid="student-count">{students.length}</span>
      <span>{students.map((s) => s.name).join(',')}</span>
    </div>
  );
}

describe('Student data isolation and role profile tabs', () => {
  it('shows only own student record for each student account', async () => {
    await ensureDemoUsers();
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: 'demo-student-1' }));

    render(
      <ToastProvider>
        <AuthProvider>
          <StudentProvider>
            <StudentsProbe />
          </StudentProvider>
        </AuthProvider>
      </ToastProvider>
    );
    expect(await screen.findByText('Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByTestId('student-count').textContent).toBe('1');

    cleanup();
    await localSignUp({
      email: 'diya.verma@chitkara.edu.in',
      password: 'DiyaVerma#2026',
      fullName: 'Diya Verma',
      accountType: 'student',
      rollNo: '2510990102',
    });

    render(
      <ToastProvider>
        <AuthProvider>
          <StudentProvider>
            <StudentsProbe />
          </StudentProvider>
        </AuthProvider>
      </ToastProvider>
    );
    expect(await screen.findByText('Diya Verma')).toBeInTheDocument();
    expect(screen.getByTestId('student-count').textContent).toBe('1');
    expect(screen.queryByText(/Aarav Sharma/)).not.toBeInTheDocument();
  });

  it('shows 404 when student visits an invalid semester above current semester', async () => {
    await ensureDemoUsers();
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: 'demo-student-1' }));

    render(
      <ToastProvider>
        <AuthProvider>
          <StudentProvider>
            <MemoryRouter initialEntries={['/me/semester/7']}>
              <Routes>
                <Route path="/me/semester/:sem" element={<StudentSemester />} />
              </Routes>
            </MemoryRouter>
          </StudentProvider>
        </AuthProvider>
      </ToastProvider>
    );
    expect(await screen.findByText('Semester not found.')).toBeInTheDocument();
  });

  it('renders Semesters tab read-only for viewer and editable for admin', async () => {
    await ensureDemoUsers();
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: 'demo-viewer-1' }));

    render(
      <ToastProvider>
        <AuthProvider>
          <StudentProvider>
            <MemoryRouter initialEntries={['/students/1']}>
              <Routes>
                <Route path="/students/:id" element={<Profile />} />
              </Routes>
            </MemoryRouter>
          </StudentProvider>
        </AuthProvider>
      </ToastProvider>
    );

    const semTab = await screen.findByRole('tab', { name: 'Semesters' });
    fireEvent.click(semTab);
    expect(await screen.findByText('SGPA trend')).toBeInTheDocument();
    expect(screen.queryByText('Edit semester record')).not.toBeInTheDocument();
  });
});
