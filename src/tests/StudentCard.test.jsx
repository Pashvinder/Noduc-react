/*
 * UI tests for StudentCard rendering and role-based Admin button visibility.
 * Course concept: React Testing Library, MemoryRouter, conditional rendering.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import StudentCard from '../components/StudentCard.jsx';

afterEach(() => {
  cleanup();
});

const mockStudent = {
  id: '1',
  name: 'Aarav Sharma',
  rollNo: '2510990101',
  branch: 'CSE',
  semester: 3,
  cgpa: 9.2,
  mood: 'On Fire',
};

describe('StudentCard', () => {
  it('renders student name and CGPA, and hides admin buttons for viewer', () => {
    render(
      <MemoryRouter>
        <StudentCard student={mockStudent} isAdmin={false} />
      </MemoryRouter>
    );
    expect(screen.getByText('Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByText('CGPA 9.2')).toBeInTheDocument();
    expect(screen.queryByLabelText('Edit Aarav Sharma')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Delete Aarav Sharma')).not.toBeInTheDocument();
  });

  it('shows edit and delete buttons for admin', () => {
    render(
      <MemoryRouter>
        <StudentCard
          student={mockStudent}
          isAdmin
          onEdit={() => {}}
          onDelete={() => {}}
        />
      </MemoryRouter>
    );
    expect(screen.getByLabelText('Edit Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByLabelText('Delete Aarav Sharma')).toBeInTheDocument();
  });
});
