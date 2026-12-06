/*
 * UI tests for StudentQuickView blurred popup and outside-click dismissal.
 * Course concept: React Testing Library, MemoryRouter, backdrop click behavior.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import StudentQuickView from '../components/StudentQuickView.jsx';

afterEach(() => {
  cleanup();
});

const mockStudent = {
  id: '1',
  name: 'Aarav Sharma',
  rollNo: '2510990101',
  email: 'aarav@chitkara.edu.in',
  branch: 'CSE',
  semester: 3,
  cgpa: 9.2,
  projects: 6,
  internships: 2,
  skills: [{ name: 'React', level: 90 }],
  timeline: [],
};

describe('StudentQuickView', () => {
  it('opens student card and closes when clicking outside on the blurred backdrop', () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <StudentQuickView student={mockStudent} onClose={onClose} />
      </MemoryRouter>
    );

    expect(screen.getByText('Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByText('9.2')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Aarav Sharma'));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('quick-view-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
