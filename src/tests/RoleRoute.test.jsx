/*
 * Integration tests for RoleRoute redirects when logged out or wrong role.
 * Course concept: Integration testing, MemoryRouter, AuthContext session simulation.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import RoleRoute from '../routes/RoleRoute.jsx';
import { SESSION_KEY, ensureDemoUsers } from '../services/localAuthSeed.js';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

function LoginProbe() {
  const location = useLocation();
  const from = location.state && location.state.from ? location.state.from : '';
  return <div>Login Page {from}</div>;
}

describe('RoleRoute', () => {
  it('redirects logged out users to /login and remembers wanted page', async () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/students?branch=CSE']}>
          <Routes>
            <Route path="/login" element={<LoginProbe />} />
            <Route element={<RoleRoute roles={['admin', 'viewer']} />}>
              <Route path="/students" element={<div>Students Page</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
    expect(await screen.findByText('Login Page /students?branch=CSE')).toBeInTheDocument();
  });

  it('blocks student from /students and redirects to /me', async () => {
    await ensureDemoUsers();
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: 'demo-student-1' }));

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/students']}>
          <Routes>
            <Route path="/me" element={<div>Student Home</div>} />
            <Route element={<RoleRoute roles={['admin', 'viewer']} />}>
              <Route path="/students" element={<div>Students Page</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
    expect(await screen.findByText('Student Home')).toBeInTheDocument();
  });

  it('blocks viewer from /me and /admin/users and redirects to /dashboard', async () => {
    await ensureDemoUsers();
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: 'demo-viewer-1' }));

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/me']}>
          <Routes>
            <Route path="/dashboard" element={<div>Dashboard Home</div>} />
            <Route element={<RoleRoute roles={['student']} />}>
              <Route path="/me" element={<div>Student Home</div>} />
            </Route>
            <Route element={<RoleRoute roles={['admin']} />}>
              <Route path="/admin/users" element={<div>Admin Users</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
    expect(await screen.findByText('Dashboard Home')).toBeInTheDocument();

    cleanup();
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/admin/users']}>
          <Routes>
            <Route path="/dashboard" element={<div>Dashboard Home</div>} />
            <Route element={<RoleRoute roles={['admin']} />}>
              <Route path="/admin/users" element={<div>Admin Users</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
    expect(await screen.findByText('Dashboard Home')).toBeInTheDocument();
  });

  it('blocks student from another student wrapped URL and redirects to /me', async () => {
    await ensureDemoUsers();
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: 'demo-student-1' }));

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/wrapped/2/1']}>
          <Routes>
            <Route path="/me" element={<div>Student Home</div>} />
            <Route element={<RoleRoute roles={['admin', 'viewer']} />}>
              <Route path="/wrapped/:id/:sem" element={<div>Other Wrapped</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
    expect(await screen.findByText('Student Home')).toBeInTheDocument();
    expect(screen.queryByText('Other Wrapped')).not.toBeInTheDocument();
  });
});
