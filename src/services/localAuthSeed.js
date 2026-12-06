/*
 * Salted SHA-256 helpers, session helpers, and demo seeding for local fallback auth.
 * Course concept: Web Crypto API (crypto.subtle), async/await, localStorage seeding.
 */
export const USERS_DB_KEY = 'nodus_db_users';
export const SESSION_KEY = 'nodus_session';

function toHex(buffer) {
  const bytes = new Uint8Array(buffer);
  let hex = '';
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export function createSalt() {
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return toHex(bytes.buffer);
}

export async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return toHex(digest);
}

export function readLocalUsers() {
  try {
    const raw = window.localStorage.getItem(USERS_DB_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeLocalUsers(users) {
  try {
    window.localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors.
  }
}

export function toProfile(record) {
  return {
    id: record.id,
    full_name: record.full_name,
    email: record.email,
    role: record.role,
    student_id: record.student_id || null,
    avatar_url: record.avatar_url || '',
    created_at: record.created_at,
  };
}

export function toUser(record) {
  return {
    id: record.id,
    email: record.email,
    user_metadata: {
      full_name: record.full_name,
      account_type: record.role === 'student' ? 'student' : 'viewer',
      roll_no: record.pendingRollNo || '',
    },
  };
}

export function writeSession(userId) {
  try {
    if (userId) window.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId }));
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export async function ensureDemoUsers() {
  const existing = readLocalUsers();
  if (Array.isArray(existing) && existing.length > 0) return existing;

  const demos = [
    { id: 'demo-admin-1', full_name: 'Pashvinder Dhiman', email: 'admin@nodus.local', password: 'Admin@Nodus2026', role: 'admin', student_id: null },
    { id: 'demo-viewer-1', full_name: 'Faculty Viewer', email: 'viewer@nodus.local', password: 'Viewer@Nodus2026', role: 'viewer', student_id: null },
    { id: 'demo-student-1', full_name: 'Aarav Sharma', email: 'aarav.sharma@chitkara.edu.in', password: 'Student@Nodus2026', role: 'student', student_id: '1' },
  ];

  const seeded = [];
  for (let i = 0; i < demos.length; i += 1) {
    const item = demos[i];
    const salt = createSalt();
    const passwordHash = await hashPassword(item.password, salt);
    seeded.push({
      id: item.id,
      full_name: item.full_name,
      email: item.email,
      role: item.role,
      student_id: item.student_id,
      avatar_url: '',
      salt,
      passwordHash,
      created_at: new Date().toISOString(),
    });
  }

  writeLocalUsers(seeded);
  return seeded;
}
