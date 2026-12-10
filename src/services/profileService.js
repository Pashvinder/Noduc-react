/*
 * Profile queries, avatar updates, student-claim RPC, and admin user management helpers.
 * Course concept: Supabase RPC/REST queries, localStorage fallback, least-privilege checks.
 */
import { supabase, isSupabaseConfigured } from './supabase.js';
import { ensureDemoUsers, writeLocalUsers, toProfile } from './localAuthSeed.js';

const PRESERVED_FALLBACK_KEYS = ['nodus_theme', 'nodus_db_users', 'nodus_students', 'nodus_db_semesters'];
const PENDING_AVATAR_PREFIX = 'nodus_pending_avatar_';

export function clearNodusStorageKeys() {
  try {
    const keys = Object.keys(window.localStorage);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      if (!key.startsWith('nodus_')) continue;
      if (key.startsWith(PENDING_AVATAR_PREFIX)) continue;
      if (!isSupabaseConfigured && PRESERVED_FALLBACK_KEYS.includes(key)) continue;
      if (key === 'nodus_theme') continue;
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors.
  }
}

export function savePendingAvatar(email, dataUrl) {
  if (!email || !dataUrl) return;
  try {
    window.localStorage.setItem(`${PENDING_AVATAR_PREFIX}${String(email).trim().toLowerCase()}`, dataUrl);
  } catch {
    // Ignore storage quota errors.
  }
}

export function consumePendingAvatar(email) {
  if (!email) return '';
  const key = `${PENDING_AVATAR_PREFIX}${String(email).trim().toLowerCase()}`;
  try {
    const value = window.localStorage.getItem(key) || '';
    if (value) window.localStorage.removeItem(key);
    return value;
  } catch {
    return '';
  }
}

export async function fetchSupabaseProfile(userId) {
  if (!supabase || !userId) return null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, student_id, avatar_url, created_at')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw new Error(error.message || 'Failed to load profile.');
    if (data) return data;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return null;
}

export async function claimSupabaseStudent(rollNo) {
  if (!supabase || !rollNo || !String(rollNo).trim()) return null;
  const { data, error } = await supabase.rpc('claim_student', {
    roll: String(rollNo).trim(),
  });
  if (error) return null;
  return data || null;
}

export async function listAllProfiles() {
  if (!isSupabaseConfigured || !supabase) {
    const users = await ensureDemoUsers();
    return users.map(toProfile);
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, student_id, avatar_url, created_at')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message || 'Failed to load user accounts.');
  return data || [];
}

export async function updateUserProfile(userId, changes) {
  if (!isSupabaseConfigured || !supabase) {
    const users = await ensureDemoUsers();
    const target = users.find((u) => u.id === userId);
    if (!target) throw new Error('User not found');

    if (target.role === 'admin' && changes.role && changes.role !== 'admin') {
      const adminCount = users.filter((u) => u.role === 'admin').length;
      if (adminCount <= 1) throw new Error('Cannot demote the last admin');
    }

    const updated = users.map((u) => (u.id === userId ? { ...u, ...changes } : u));
    writeLocalUsers(updated);
    const fresh = updated.find((u) => u.id === userId);
    return toProfile(fresh);
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(changes)
    .eq('id', userId)
    .select('id, full_name, email, role, student_id, avatar_url, created_at')
    .single();

  if (error) throw new Error(error.message || 'Failed to update user profile.');
  return data;
}

export async function updateOwnAvatar(userId, avatarUrl) {
  if (!userId) throw new Error('Not signed in');
  return updateUserProfile(userId, { avatar_url: avatarUrl || '' });
}
