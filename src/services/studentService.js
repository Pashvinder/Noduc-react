/*
 * CRUD service for students table with Supabase and localStorage fallback.
 * Course concept: Promises, async/await, REST APIs, error handling.
 */
import { supabase, isSupabaseConfigured } from './supabase.js';
import sampleStudents from '../utils/sampleStudents.js';

const STORAGE_KEY = 'nodus_students';

function readLocalStudents() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleStudents));
    return sampleStudents;
  } catch {
    return sampleStudents;
  }
}

function writeLocalStudents(list) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors.
  }
}

export async function getAllStudents() {
  if (!isSupabaseConfigured) {
    return readLocalStudents();
  }

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('createdAt', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Failed to load students from Supabase.');
  }
  return data || [];
}

export async function getStudentById(id) {
  if (!id) return null;
  if (!isSupabaseConfigured) {
    const local = readLocalStudents();
    return local.find((item) => String(item.id) === String(id)) || null;
  }

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || 'Failed to load student.');
  }
  return data || null;
}

export async function createStudent(studentData) {
  const payload = {
    ...studentData,
    timeline: studentData.timeline || [],
    createdAt: new Date().toISOString(),
  };

  if (!isSupabaseConfigured) {
    const local = readLocalStudents();
    const created = { ...payload, id: String(Date.now()) };
    writeLocalStudents([created, ...local]);
    return created;
  }

  const { data, error } = await supabase
    .from('students')
    .insert([payload])
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to create student.');
  }
  return data;
}

export async function updateStudentRecord(id, changes) {
  if (!isSupabaseConfigured) {
    const local = readLocalStudents();
    const updated = local.map((item) =>
      String(item.id) === String(id) ? { ...item, ...changes } : item
    );
    writeLocalStudents(updated);
    return updated.find((item) => String(item.id) === String(id));
  }

  const { data, error } = await supabase
    .from('students')
    .update(changes)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to update student.');
  }
  return data;
}

export async function deleteStudentRecord(id) {
  if (!isSupabaseConfigured) {
    const local = readLocalStudents();
    const filtered = local.filter((item) => String(item.id) !== String(id));
    writeLocalStudents(filtered);
    return;
  }

  const { error } = await supabase.from('students').delete().eq('id', id);
  if (error) {
    throw new Error(error.message || 'Failed to delete student.');
  }
}
