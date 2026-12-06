/*
 * UI tests for StudentRow rendering and role-based Admin button visibility.
 * Course concept: React Testing Library, MemoryRouter, conditional rendering.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import StudentRow from '../components/StudentRow.jsx';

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
  photo: '',
};

function renderRow(props) {
  return render(
    <MemoryRouter>
      <table>
        <tbody>
          <StudentRow student={mockStudent} {...props} />
        </tbody>
      </table>
    </MemoryRouter>
  );
}

describe('StudentRow', () => {
  it('renders name and roll number, and hides edit/delete for viewer', () => {
    renderRow({ isAdmin: false });
    expect(screen.getByText('Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByText('2510990101')).toBeInTheDocument();
    expect(screen.getByLabelText('View profile')).toBeInTheDocument();
    expect(screen.queryByLabelText('Edit Aarav Sharma')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Delete Aarav Sharma')).not.toBeInTheDocument();
  });

  it('shows edit and delete buttons for admin', () => {
    renderRow({ isAdmin: true, onEdit: () => {}, onDelete: () => {} });
    expect(screen.getByLabelText('Edit Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByLabelText('Delete Aarav Sharma')).toBeInTheDocument();
  });
});
