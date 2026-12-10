/*
 * UI tests for Signup page requiring profile picture for all roles and Roll No.-only student onboarding.
 * Course concept: React Testing Library, mocked photo preview, conditional form fields.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { getAllStudents } from '../services/studentService.js';
import * as photoService from '../services/photoService.js';
import Signup from '../pages/Signup.jsx';

beforeEach(() => {
  window.localStorage.clear();
  vi.spyOn(photoService, 'createPhotoPreviewDataUrl').mockResolvedValue('data:image/jpeg;base64,mockphoto');
});

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
});

function createMockImageFile() {
  return new File(['img-bytes'], 'avatar.jpg', { type: 'image/jpeg' });
}

describe('Signup page', () => {
  it('requires a profile picture for Admin/User and allows creating an Admin account once uploaded', async () => {
    render(
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/signup']}>
            <Routes>
              <Route path="/signup" element={<Signup />} />
              <Route path="/dashboard" element={<div>Admin Dashboard</div>} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    );

    expect(screen.getByLabelText(/Roll no\./i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Current CGPA/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Admin'));
    expect(screen.queryByLabelText(/Roll no\./i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Faculty Owner' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'faculty@nodus.local' } });
    fireEvent.change(screen.getByLabelText(/^Password/i, { selector: 'input' }), { target: { value: 'KiteRiver#2026' } });
    fireEvent.change(screen.getByLabelText(/^Confirm password/i, { selector: 'input' }), { target: { value: 'KiteRiver#2026' } });

    const submitBtn = screen.getByRole('button', { name: 'Create account' });
    expect(submitBtn).toBeDisabled();

    const fileInput = screen.getByLabelText(/Profile picture/i);
    fireEvent.change(fileInput, { target: { files: [createMockImageFile()] } });

    await waitFor(() => expect(submitBtn).not.toBeDisabled());
    fireEvent.click(submitBtn);
    expect(await screen.findByText('Admin Dashboard')).toBeInTheDocument();
  });

  it('requires photo and creates a pending student record with Roll No. only (no self-entered marks)', async () => {
    render(
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/signup']}>
            <Routes>
              <Route path="/signup" element={<Signup />} />
              <Route path="/me" element={<div>Student Portal</div>} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    );

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Kabir Verma' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'kabir.v@chitkara.edu.in' } });
    fireEvent.change(screen.getByLabelText(/Roll no\./i), { target: { value: '2510990888' } });
    fireEvent.change(screen.getByLabelText(/^Password/i, { selector: 'input' }), { target: { value: 'KiteRiver#2026' } });
    fireEvent.change(screen.getByLabelText(/^Confirm password/i, { selector: 'input' }), { target: { value: 'KiteRiver#2026' } });

    const submitBtn = screen.getByRole('button', { name: 'Create account' });
    expect(submitBtn).toBeDisabled();

    fireEvent.change(screen.getByLabelText(/Profile picture/i), { target: { files: [createMockImageFile()] } });
    await waitFor(() => expect(submitBtn).not.toBeDisabled());

    fireEvent.click(submitBtn);
    expect(await screen.findByText('Student Portal')).toBeInTheDocument();

    const students = await getAllStudents();
    const created = students.find((s) => s.rollNo === '2510990888');
    expect(created).toBeDefined();
    expect(created.name).toBe('Kabir Verma');
    expect(created.branch).toBe('Pending');
    expect(created.cgpa).toBe(0);
    expect(created.photo).toBe('data:image/jpeg;base64,mockphoto');
  });
});
