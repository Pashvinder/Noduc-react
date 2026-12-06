/*
 * UI tests for HomeNavbar route links and accessibility control buttons.
 * Course concept: React Testing Library, MemoryRouter, DOM attribute toggles.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import HomeNavbar from '../components/home/HomeNavbar.jsx';

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-font-scale');
  document.documentElement.removeAttribute('data-contrast');
});

afterEach(() => {
  cleanup();
});

function renderHomeNavbar() {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter>
          <HomeNavbar />
        </MemoryRouter>
      </AuthProvider>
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

  it('toggles larger text and high contrast attributes', () => {
    renderHomeNavbar();
    const textBtn = screen.getByLabelText('Toggle larger text');
    const contrastBtn = screen.getByLabelText('Toggle high contrast');

    fireEvent.click(textBtn);
    expect(document.documentElement.getAttribute('data-font-scale')).toBe('large');

    fireEvent.click(contrastBtn);
    expect(document.documentElement.getAttribute('data-contrast')).toBe('high');
  });
});
