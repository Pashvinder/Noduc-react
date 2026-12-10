/*
 * Integration tests verifying student data isolation, read-only Student Portal,
 * invalid sem 404, and Admin/User ('viewer') editable Semesters + '+' add-next-semester flow.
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
import StudentProfileEdit from '../pages/StudentProfileEdit.jsx';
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

describe('Student data isolation and role permissions', () => {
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
      avatarPreview: 'data:image/jpeg;base64,diyaphoto',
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

  it('keeps Student Profile strictly read-only for skills/timeline/marks while allowing photo & password', async () => {
    await ensureDemoUsers();
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: 'demo-student-1' }));

    render(
      <ToastProvider>
        <AuthProvider>
          <StudentProvider>
            <MemoryRouter initialEntries={['/me/profile']}>
              <Routes>
                <Route path="/me/profile" element={<StudentProfileEdit />} />
              </Routes>
            </MemoryRouter>
          </StudentProvider>
        </AuthProvider>
      </ToastProvider>
    );

    expect(await screen.findByText('My Profile')).toBeInTheDocument();
    expect(screen.getAllByText('Managed by Admin / User').length).toBe(3);
    expect(screen.queryByPlaceholderText('Skill name')).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Milestone title')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Profile picture/i)).toBeInTheDocument();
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

  it('allows User (viewer) to view/edit credentials, add next semester with +, and edit semester marks', async () => {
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

    expect(await screen.findByRole('button', { name: 'Edit details' })).toBeInTheDocument();
    const semTab = screen.getByRole('tab', { name: 'Semesters' });
    fireEvent.click(semTab);

    expect(await screen.findByText('SGPA trend')).toBeInTheDocument();
    const addNextBtn = screen.getByRole('button', { name: 'Add Sem 4' });
    expect(addNextBtn).toBeInTheDocument();

    fireEvent.click(addNextBtn);
    expect(await screen.findByText('Add semester 4 record')).toBeInTheDocument();
    expect(await screen.findByDisplayValue('Database Management Systems')).toBeInTheDocument();
  });
});
