/*
 * LocalStorage fallback auth service when Supabase env keys are absent (demo only).
 * Course concept: Async auth flows, salted SHA-256 verification, pending student linking.
 */
import sampleStudents from '../utils/sampleStudents.js';
import { normalizeAccountType } from '../utils/roleHome.js';
import {
  SESSION_KEY,
  createSalt,
  hashPassword,
  readLocalUsers,
  writeLocalUsers,
  toProfile,
  toUser,
  writeSession,
  ensureDemoUsers,
} from './localAuthSeed.js';
import { onboardStudentLocal, normalizeStudentDetails } from './studentOnboarding.js';

function readStudentsForClaim() {
  try {
    const raw = window.localStorage.getItem('nodus_students');
    return raw ? JSON.parse(raw) : sampleStudents;
  } catch {
    return sampleStudents;
  }
}

export async function getLocalSession() {
  const users = await ensureDemoUsers();
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const match = users.find((u) => u.id === parsed.userId);
    return match ? { user: toUser(match), profile: toProfile(match) } : null;
  } catch {
    return null;
  }
}

export async function localClaimStudent(userId, rollNo) {
  if (!rollNo || !String(rollNo).trim()) return null;
  const users = await ensureDemoUsers();
  const caller = users.find((u) => u.id === userId);
  if (!caller || caller.role !== 'student') return null;

  const cleanRoll = String(rollNo).trim().toLowerCase();
  const cleanEmail = String(caller.email || '').trim().toLowerCase();
  const target = readStudentsForClaim().find(
    (s) => String(s.rollNo || '').trim().toLowerCase() === cleanRoll && String(s.email || '').trim().toLowerCase() === cleanEmail
  );
  if (!target) return null;

  const taken = users.some((u) => u.id !== userId && u.student_id && String(u.student_id) === String(target.id));
  if (taken) return null;

  writeLocalUsers(users.map((u) => (u.id === userId ? { ...u, student_id: String(target.id), pendingRollNo: '' } : u)));
  return String(target.id);
}

export async function localSignIn(email, password) {
  const users = await ensureDemoUsers();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const record = users.find((u) => String(u.email).toLowerCase() === cleanEmail);
  if (!record) throw new Error('Wrong email or password');

  const candidateHash = await hashPassword(String(password || ''), record.salt);
  if (candidateHash !== record.passwordHash) throw new Error('Wrong email or password');

  writeSession(record.id);
  let claimFailed = false;
  if (record.role === 'student' && !record.student_id) {
    if (record.pendingStudent && record.pendingStudent.rollNo) {
      await onboardStudentLocal({
        userId: record.id,
        fullName: record.full_name,
        email: record.email,
        details: { ...record.pendingStudent, photo: record.avatar_url || record.pendingStudent.photo || '' },
      });
    } else if (record.pendingRollNo) {
      const claimedId = await localClaimStudent(record.id, record.pendingRollNo);
      if (!claimedId) claimFailed = true;
    }
  }

  const fresh = readLocalUsers().find((u) => u.id === record.id) || record;
  return { user: toUser(fresh), profile: toProfile(fresh), claimFailed };
}

export async function localSignUp({
  email,
  password,
  fullName,
  accountType,
  rollNo,
  studentDetails = null,
  avatarPreview = '',
}) {
  const users = await ensureDemoUsers();
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (users.some((u) => String(u.email).toLowerCase() === cleanEmail)) {
    throw new Error('Account already exists for this email');
  }

  const safeRole = normalizeAccountType(accountType);
  const photoUrl = String(avatarPreview || (studentDetails && studentDetails.photo) || '').trim();
  const details = safeRole === 'student'
    ? normalizeStudentDetails({ ...(studentDetails || {}), rollNo: studentDetails?.rollNo || rollNo, photo: photoUrl })
    : null;

  if (safeRole === 'student' && details && details.rollNo) {
    const conflict = readStudentsForClaim().find(
      (s) => String(s.rollNo || '').trim().toLowerCase() === details.rollNo.toLowerCase() && String(s.email || '').trim().toLowerCase() !== cleanEmail
    );
    if (conflict) throw new Error('Roll number already registered to another student');
  }

  const salt = createSalt();
  const passwordHash = await hashPassword(String(password || ''), salt);
  const newUser = {
    id: `local-${Date.now()}`,
    full_name: String(fullName || '').trim(),
    email: cleanEmail,
    role: safeRole,
    student_id: null,
    avatar_url: photoUrl,
    pendingRollNo: safeRole === 'student' && details ? details.rollNo : '',
    pendingStudent: safeRole === 'student' ? details : null,
    salt,
    passwordHash,
    created_at: new Date().toISOString(),
  };

  writeLocalUsers([...users, newUser]);
  writeSession(newUser.id);
  if (safeRole === 'student' && details && details.rollNo) {
    await onboardStudentLocal({ userId: newUser.id, fullName: newUser.full_name, email: cleanEmail, details });
  }
  const fresh = readLocalUsers().find((u) => u.id === newUser.id) || newUser;
  return { user: toUser(fresh), profile: toProfile(fresh), needsConfirmation: false, claimFailed: false };
}

export function localSignOut() {
  writeSession(null);
}

export async function localUpdatePassword(newPassword) {
  const session = await getLocalSession();
  if (!session) throw new Error('Not signed in');
  const users = await ensureDemoUsers();
  const salt = createSalt();
  const passwordHash = await hashPassword(String(newPassword || ''), salt);
  writeLocalUsers(users.map((u) => (u.id === session.user.id ? { ...u, salt, passwordHash } : u)));
}
