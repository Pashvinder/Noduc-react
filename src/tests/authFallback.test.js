/*
 * Unit tests for local fallback auth, admin/student/viewer signup, and admin guards.
 * Course concept: Async unit tests, salted SHA-256 verification, security invariants.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { localSignIn, localSignUp, localUpdatePassword } from '../services/localAuth.js';
import { updateUserProfile, clearNodusStorageKeys } from '../services/profileService.js';
import { ensureDemoUsers, SESSION_KEY } from '../services/localAuthSeed.js';

beforeEach(() => {
  window.localStorage.clear();
});

describe('localAuth fallback and profile guards', () => {
  it('signs in seeded accounts and rejects wrong credentials uniformly', async () => {
    const adminRes = await localSignIn('admin@nodus.local', 'Admin@Nodus2026');
    expect(adminRes.profile.role).toBe('admin');

    const studentRes = await localSignIn('aarav.sharma@chitkara.edu.in', 'Student@Nodus2026');
    expect(studentRes.profile.role).toBe('student');
    expect(studentRes.profile.student_id).toBe('1');

    await expect(localSignIn('admin@nodus.local', 'WrongPass!1')).rejects.toThrow('Wrong email or password');
    await expect(localSignIn('missing@nodus.local', 'Admin@Nodus2026')).rejects.toThrow('Wrong email or password');
  });

  it('supports admin, viewer, and student signup with roll/email claim matching', async () => {
    const adminSignup = await localSignUp({
      email: 'newadmin@nodus.local',
      password: 'AdminUser#2026',
      fullName: 'New Admin',
      accountType: 'admin',
      rollNo: '',
    });
    expect(adminSignup.profile.role).toBe('admin');

    const fallbackViewer = await localSignUp({
      email: 'newstaff@nodus.local',
      password: 'StaffUser#2026',
      fullName: 'New Staff',
      accountType: 'unknown-role',
      rollNo: '',
    });
    expect(fallbackViewer.profile.role).toBe('viewer');

    const mismatch = await localSignUp({
      email: 'wrongemail@chitkara.edu.in',
      password: 'StudentTwo#2026',
      fullName: 'Other Student',
      accountType: 'student',
      rollNo: '2510990102',
    });
    expect(mismatch.profile.role).toBe('student');
    expect(mismatch.profile.student_id).toBeNull();
    expect(mismatch.claimFailed).toBe(true);

    const matched = await localSignUp({
      email: 'diya.verma@chitkara.edu.in',
      password: 'DiyaVerma#2026',
      fullName: 'Diya Verma',
      accountType: 'student',
      rollNo: '2510990102',
    });
    expect(matched.profile.student_id).toBe('2');
    expect(matched.claimFailed).toBe(false);
  });

  it('prevents demoting the last admin and updates password hash', async () => {
    await ensureDemoUsers();
    await expect(updateUserProfile('demo-admin-1', { role: 'viewer' })).rejects.toThrow('Cannot demote the last admin');

    await localSignIn('viewer@nodus.local', 'Viewer@Nodus2026');
    await localUpdatePassword('NewViewer#2026');
    const signed = await localSignIn('viewer@nodus.local', 'NewViewer#2026');
    expect(signed.profile.role).toBe('viewer');

    window.localStorage.setItem('nodus_auth', 'legacy');
    window.localStorage.setItem('nodus_theme', 'dark');
    clearNodusStorageKeys();
    expect(window.localStorage.getItem('nodus_auth')).toBeNull();
    expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
    expect(window.localStorage.getItem('nodus_theme')).toBe('dark');
  });
});
