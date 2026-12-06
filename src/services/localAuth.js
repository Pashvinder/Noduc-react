/*
 * LocalStorage fallback auth service when Supabase env keys are absent (demo only).
 * Course concept: Async auth flows, salted SHA-256 verification, cross-tab storage sync.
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
    if (!match) return null;
    return { user: toUser(match), profile: toProfile(match) };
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
    (s) =>
      String(s.rollNo || '').trim().toLowerCase() === cleanRoll &&
      String(s.email || '').trim().toLowerCase() === cleanEmail
  );
  if (!target) return null;

  const taken = users.some(
    (u) => u.id !== userId && u.student_id && String(u.student_id) === String(target.id)
  );
  if (taken) return null;

  const updated = users.map((u) =>
    u.id === userId ? { ...u, student_id: String(target.id), pendingRollNo: '' } : u
  );
  writeLocalUsers(updated);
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
  if (record.role === 'student' && !record.student_id && record.pendingRollNo) {
    const claimedId = await localClaimStudent(record.id, record.pendingRollNo);
    if (!claimedId) claimFailed = true;
  }

  const fresh = readLocalUsers().find((u) => u.id === record.id) || record;
  return { user: toUser(fresh), profile: toProfile(fresh), claimFailed };
}

export async function localSignUp({ email, password, fullName, accountType, rollNo }) {
  const users = await ensureDemoUsers();
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (users.some((u) => String(u.email).toLowerCase() === cleanEmail)) {
    throw new Error('Account already exists for this email');
  }

  const safeRole = normalizeAccountType(accountType);
  const salt = createSalt();
  const passwordHash = await hashPassword(String(password || ''), salt);
  const newUser = {
    id: `local-${Date.now()}`,
    full_name: String(fullName || '').trim(),
    email: cleanEmail,
    role: safeRole,
    student_id: null,
    avatar_url: '',
    pendingRollNo: safeRole === 'student' ? String(rollNo || '').trim() : '',
    salt,
    passwordHash,
    created_at: new Date().toISOString(),
  };

  writeLocalUsers([...users, newUser]);
  writeSession(newUser.id);

  let claimFailed = false;
  if (safeRole === 'student' && newUser.pendingRollNo) {
    const claimedId = await localClaimStudent(newUser.id, newUser.pendingRollNo);
    if (!claimedId) claimFailed = true;
  }

  const fresh = readLocalUsers().find((u) => u.id === newUser.id) || newUser;
  return { user: toUser(fresh), profile: toProfile(fresh), needsConfirmation: false, claimFailed };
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
  const updated = users.map((u) => (u.id === session.user.id ? { ...u, salt, passwordHash } : u));
  writeLocalUsers(updated);
}
