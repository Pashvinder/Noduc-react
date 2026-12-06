/*
 * Integration tests for ProtectedRoute redirect behavior when unauthenticated or wrong role.
 * Course concept: Integration testing, React Router MemoryRouter, AuthContext.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import ProtectedRoute from '../routes/ProtectedRoute.jsx';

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

describe('ProtectedRoute', () => {
  it('redirects unauthenticated users to /login and remembers wanted page', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/students?branch=CSE']}>
          <Routes>
            <Route path="/login" element={<LoginProbe />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/students" element={<div>Students Page</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
    expect(screen.getByText('Login Page /students?branch=CSE')).toBeInTheDocument();
  });

  it('blocks viewer from admin-only routes and redirects to /dashboard', () => {
    window.localStorage.setItem(
      'nodus_auth',
      JSON.stringify({ role: 'viewer', userName: 'Guest' })
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/admin-only']}>
          <Routes>
            <Route path="/dashboard" element={<div>Dashboard Home</div>} />
            <Route element={<ProtectedRoute requiredRole="admin" />}>
              <Route path="/admin-only" element={<div>Admin Secret</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
    expect(screen.getByText('Dashboard Home')).toBeInTheDocument();
  });
});
