/*
 * UI tests for StudentRow rendering, quick-view callback, and role-based Admin buttons.
 * Course concept: React Testing Library, user interaction spy, conditional rendering.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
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
    <table>
      <tbody>
        <StudentRow student={mockStudent} onView={() => {}} {...props} />
      </tbody>
    </table>
  );
}

describe('StudentRow', () => {
  it('renders name and roll number, calls onView, and hides edit/delete for viewer', () => {
    const onView = vi.fn();
    renderRow({ isAdmin: false, onView });
    expect(screen.getByText('Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByText('2510990101')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('View profile'));
    expect(onView).toHaveBeenCalledWith(mockStudent);

    expect(screen.queryByLabelText('Edit Aarav Sharma')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Delete Aarav Sharma')).not.toBeInTheDocument();
  });

  it('shows edit and delete buttons for admin or staff User', () => {
    renderRow({ isAdmin: true, onEdit: () => {}, onDelete: () => {} });
    expect(screen.getByLabelText('Edit Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByLabelText('Delete Aarav Sharma')).toBeInTheDocument();

    cleanup();
    renderRow({ canEdit: true, onEdit: () => {}, onDelete: () => {} });
    expect(screen.getByLabelText('Edit Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByLabelText('Delete Aarav Sharma')).toBeInTheDocument();
  });
});
