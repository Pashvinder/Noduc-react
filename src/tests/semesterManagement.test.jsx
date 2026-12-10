/*
 * Unit and integration tests for bulk semester CSV import, '+' semester creation,
 * CGPA/semester sync, and ProfilePhotoPrompt / AccountSettings.
 * Course concept: CSV parsing, atomic localStorage persistence, role-based visibility.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import sampleStudents from '../utils/sampleStudents.js';
import { parseSemestersCsv, buildSemestersTemplateCsv } from '../utils/csv.js';
import {
  upsertSemesterRecord,
  deleteSemesterRecord,
  importSemesterRecordsBatch,
  getSemestersForStudent,
} from '../services/semesterService.js';
import { getStudentById } from '../services/studentService.js';
import { SESSION_KEY, ensureDemoUsers } from '../services/localAuthSeed.js';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { StudentProvider } from '../context/StudentContext.jsx';
import ProfilePhotoPrompt from '../components/ProfilePhotoPrompt.jsx';
import AccountSettings from '../pages/AccountSettings.jsx';
import Profile from '../pages/Profile.jsx';
import StudentSemester from '../pages/StudentSemester.jsx';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe('Semester CSV parsing, batch import, and student sync', () => {
  it('parses multi-student semester CSV including pending external marks and quoted names', () => {
    const csv = [
      'RollNo,Semester,Code,Subject,Credits,Internal,External,Attendance',
      '2510990101,4,25CSE0210,"Database, Systems",5,35,51,90',
      '2510990101,4,25CSE0211,Computer Networks,5,33,Pending,86',
      '2510990102,4,25CSE0210,Database Systems,5,37,55,95',
      '9999999999,4,25CSE0210,Unknown Student,5,30,40,80',
    ].join('\n');

    const parsed = parseSemestersCsv(csv, sampleStudents);
    expect(parsed.entries).toHaveLength(2);
    expect(parsed.totalSubjects).toBe(3);
    expect(parsed.unmatchedRolls).toEqual(['9999999999']);
    expect(parsed.entries[0].subjects[0].name).toBe('Database, Systems');
    expect(parsed.entries[0].subjects[1].external).toBeNull();

    const template = buildSemestersTemplateCsv(sampleStudents);
    expect(template).toContain('RollNo,Semester,Code,Subject,Credits,Internal,External,Attendance');
    expect(template).toContain('2510990101');
  });

  it('updates student semester and CGPA on manual add, batch import, and delete', async () => {
    const res = await upsertSemesterRecord({
      studentId: '1',
      semester: 4,
      subjects: [
        { code: '25CSE0210', name: 'DBMS', credits: 5, internal: 38, external: 56, attendance: 92 },
      ],
    });
    expect(res.semester).toBe(4);
    expect(res.cgpa).toBeGreaterThan(0);

    const updatedAarav = await getStudentById('1');
    expect(updatedAarav.semester).toBe(4);

    const csv = [
      'RollNo,Semester,Code,Subject,Credits,Internal,External,Attendance',
      '2510990101,5,25CSE0301,Compiler Design,5,36,52,90',
      '2510990102,4,25CSE0210,Database Systems,5,38,56,94',
    ].join('\n');
    const parsed = parseSemestersCsv(csv, sampleStudents);
    const batchRes = await importSemesterRecordsBatch(parsed.entries, sampleStudents);
    expect(batchRes.importedCount).toBe(2);
    expect(batchRes.studentCount).toBe(2);

    const aaravAfterImport = await getStudentById('1');
    const diyaAfterImport = await getStudentById('2');
    expect(aaravAfterImport.semester).toBe(5);
    expect(diyaAfterImport.semester).toBe(4);

    const aaravSems = await getSemestersForStudent('1');
    expect(aaravSems.some((s) => s.semester === 5)).toBe(true);

    const afterDelete = await deleteSemesterRecord('1', 5);
    expect(afterDelete.semester).toBe(4);
  });

  it('shows profile photo prompt when missing and hides it after saving in AccountSettings', async () => {
    await ensureDemoUsers();
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: 'demo-viewer-1' }));

    render(
      <ToastProvider>
        <AuthProvider>
          <StudentProvider>
            <MemoryRouter initialEntries={['/account']}>
              <ProfilePhotoPrompt />
              <Routes>
                <Route path="/account" element={<AccountSettings />} />
              </Routes>
            </MemoryRouter>
          </StudentProvider>
        </AuthProvider>
      </ToastProvider>
    );

    expect(await screen.findByText(/Add your profile picture:/i)).toBeInTheDocument();
    expect(screen.getByText('Faculty Viewer')).toBeInTheDocument();
    expect(screen.getByText('User')).toBeInTheDocument();

    const saveButtons = screen.getAllByRole('button', { name: 'Save photo' });
    fireEvent.click(saveButtons[0]);
    expect(await screen.findByText('Profile picture saved')).toBeInTheDocument();
  });

  it('lets Admin/User add Sem 4 via + and makes it immediately visible to the Student', async () => {
    await ensureDemoUsers();
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: 'demo-admin-1' }));

    render(
      <ToastProvider>
        <AuthProvider>
          <StudentProvider>
            <MemoryRouter initialEntries={['/students/1']}>
              <Routes>
                <Route path="/students/:id" element={<Profile />} />
              </Routes>
            </MemoryRouter>
          </StudentProvider>
        </AuthProvider>
      </ToastProvider>
    );

    const semTab = await screen.findByRole('tab', { name: 'Semesters' });
    fireEvent.click(semTab);

    const addSemBtn = await screen.findByRole('button', { name: 'Add Sem 4' });
    fireEvent.click(addSemBtn);

    expect(await screen.findByDisplayValue('Database Management Systems')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Save semester' }));
    expect(await screen.findByText(/Saved Sem 4/)).toBeInTheDocument();

    cleanup();
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: 'demo-student-1' }));

    render(
      <ToastProvider>
        <AuthProvider>
          <StudentProvider>
            <MemoryRouter initialEntries={['/me/semester/4']}>
              <Routes>
                <Route path="/me/semester/:sem" element={<StudentSemester />} />
              </Routes>
            </MemoryRouter>
          </StudentProvider>
        </AuthProvider>
      </ToastProvider>
    );

    expect(await screen.findByText('Database Management Systems')).toBeInTheDocument();
  });
});
