/*
 * UI tests for HomeNavbar route links and dark/light theme toggle.
 * Course concept: React Testing Library, MemoryRouter, theme attribute toggle.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { StudentProvider } from '../context/StudentContext.jsx';
import HomeNavbar from '../components/home/HomeNavbar.jsx';

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

afterEach(() => {
  cleanup();
});

function renderHomeNavbar() {
  return render(
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <StudentProvider>
            <MemoryRouter>
              <HomeNavbar />
            </MemoryRouter>
          </StudentProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('HomeNavbar', () => {
  it('renders all page links from Dashboard to Teammates', () => {
    renderHomeNavbar();
    expect(screen.getAllByText('Dashboard').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Students').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Battle').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Career').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Teammates').length).toBeGreaterThan(0);
  });

  it('toggles between light and dark theme', () => {
    renderHomeNavbar();
    const themeBtn = screen.getByLabelText('Switch to dark mode');
    fireEvent.click(themeBtn);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
