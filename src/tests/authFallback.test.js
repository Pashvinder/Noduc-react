/*
 * Unit tests for local fallback auth, pending student onboarding, avatar persistence, and admin guards.
 * Course concept: Async unit tests, salted SHA-256 verification, onboarding invariants.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { localSignIn, localSignUp, localUpdatePassword } from '../services/localAuth.js';
import { updateUserProfile, updateOwnAvatar, clearNodusStorageKeys } from '../services/profileService.js';
import { getAllStudents } from '../services/studentService.js';
import { getSemestersForStudent } from '../services/semesterService.js';
import { ensureDemoUsers, SESSION_KEY } from '../services/localAuthSeed.js';

beforeEach(() => {
  window.localStorage.clear();
});

describe('localAuth fallback and pending student onboarding', () => {
  it('signs in seeded accounts and rejects wrong credentials uniformly', async () => {
    const adminRes = await localSignIn('admin@nodus.local', 'Admin@Nodus2026');
    expect(adminRes.profile.role).toBe('admin');

    const studentRes = await localSignIn('aarav.sharma@chitkara.edu.in', 'Student@Nodus2026');
    expect(studentRes.profile.role).toBe('student');
    expect(studentRes.profile.student_id).toBe('1');

    await expect(localSignIn('admin@nodus.local', 'WrongPass!1')).rejects.toThrow('Wrong email or password');
    await expect(localSignIn('missing@nodus.local', 'Admin@Nodus2026')).rejects.toThrow('Wrong email or password');
  });

  it('creates pending student record without self-entered marks and stores avatar on signup', async () => {
    const adminSignup = await localSignUp({
      email: 'newadmin@nodus.local',
      password: 'AdminUser#2026',
      fullName: 'New Admin',
      accountType: 'admin',
      rollNo: '',
      avatarPreview: 'data:image/jpeg;base64,adminpic',
    });
    expect(adminSignup.profile.role).toBe('admin');
    expect(adminSignup.profile.avatar_url).toBe('data:image/jpeg;base64,adminpic');

    await expect(
      localSignUp({
        email: 'wrongemail@chitkara.edu.in',
        password: 'StudentTwo#2026',
        fullName: 'Other Student',
        accountType: 'student',
        rollNo: '2510990102',
        avatarPreview: 'data:image/jpeg;base64,otherpic',
      })
    ).rejects.toThrow('Roll number already registered to another student');

    const created = await localSignUp({
      email: 'riya.kapoor@chitkara.edu.in',
      password: 'RiyaKapoor#2026',
      fullName: 'Riya Kapoor',
      accountType: 'student',
      rollNo: '2510990999',
      studentDetails: { rollNo: '2510990999' },
      avatarPreview: 'data:image/jpeg;base64,riyapic',
    });
    expect(created.profile.student_id).toBeTruthy();
    expect(created.profile.avatar_url).toBe('data:image/jpeg;base64,riyapic');

    const allStudents = await getAllStudents();
    const found = allStudents.find((s) => s.rollNo === '2510990999');
    expect(found).toBeDefined();
    expect(found.branch).toBe('Pending');
    expect(found.cgpa).toBe(0);
    expect(found.photo).toBe('data:image/jpeg;base64,riyapic');

    const sems = await getSemestersForStudent(found.id);
    expect(sems).toHaveLength(0);
  });

  it('prevents demoting the last admin, updates avatar, and updates password hash', async () => {
    await ensureDemoUsers();
    await expect(updateUserProfile('demo-admin-1', { role: 'viewer' })).rejects.toThrow('Cannot demote the last admin');

    const updated = await updateOwnAvatar('demo-viewer-1', 'data:image/jpeg;base64,viewerpic');
    expect(updated.avatar_url).toBe('data:image/jpeg;base64,viewerpic');

    await localSignIn('viewer@nodus.local', 'Viewer@Nodus2026');
    await localUpdatePassword('NewViewer#2026');
    const signed = await localSignIn('viewer@nodus.local', 'NewViewer#2026');
    expect(signed.profile.role).toBe('viewer');
    expect(signed.profile.avatar_url).toBe('data:image/jpeg;base64,viewerpic');

    window.localStorage.setItem('nodus_auth', 'legacy');
    window.localStorage.setItem('nodus_theme', 'dark');
    window.localStorage.setItem('nodus_pending_avatar_test@nodus.local', 'data:image/jpeg;base64,abc');
    clearNodusStorageKeys();
    expect(window.localStorage.getItem('nodus_auth')).toBeNull();
    expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
    expect(window.localStorage.getItem('nodus_theme')).toBe('dark');
    expect(window.localStorage.getItem('nodus_pending_avatar_test@nodus.local')).toBe('data:image/jpeg;base64,abc');
  });
});
