/*
 * Integration tests for ProtectedRoute redirect behavior when unauthenticated or wrong role.
 * Course concept: Integration testing, React Router MemoryRouter, AuthContext.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import ProtectedRoute from '../routes/ProtectedRoute.jsx';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('ProtectedRoute', () => {
  it('redirects unauthenticated users to /login', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/students']}>
          <Routes>
            <Route path="/login" element={<div>Login Page</div>} />
            <Route element={<ProtectedRoute />}>
              <Route path="/students" element={<div>Students Page</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('blocks viewer from admin-only routes and redirects to /', () => {
    window.localStorage.setItem(
      'nodus_auth',
      JSON.stringify({ role: 'viewer', userName: 'Guest' })
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/admin-only']}>
          <Routes>
            <Route path="/" element={<div>Dashboard Home</div>} />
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
