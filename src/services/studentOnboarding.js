/*
 * Links a student signup to an existing record by Roll No + email, or creates a pending record
 * without self-entered marks/CGPA (Admin and User control academic credentials and marks).
 * Course concept: Onboarding workflow, Supabase SECURITY DEFINER RPC, localStorage sync.
 */
import { supabase, isSupabaseConfigured } from './supabase.js';
import sampleStudents from '../utils/sampleStudents.js';
import { ensureDemoUsers, writeLocalUsers } from './localAuthSeed.js';
import { updateStudentRecord } from './studentService.js';

const STUDENTS_KEY = 'nodus_students';

function readStudentsLocal() {
  try {
    const raw = window.localStorage.getItem(STUDENTS_KEY);
    if (raw) return JSON.parse(raw);
    window.localStorage.setItem(STUDENTS_KEY, JSON.stringify(sampleStudents));
    return sampleStudents;
  } catch {
    return sampleStudents;
  }
}

function writeStudentsLocal(value) {
  try {
    window.localStorage.setItem(STUDENTS_KEY, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors.
  }
}

export function normalizeStudentDetails(details = {}) {
  return {
    rollNo: String(details.rollNo || '').trim(),
    photo: String(details.photo || '').trim(),
  };
}

export async function onboardStudentLocal({ userId, fullName, email, details }) {
  const clean = normalizeStudentDetails(details);
  if (!clean.rollNo) return null;

  const users = await ensureDemoUsers();
  const students = readStudentsLocal();
  const existing = students.find(
    (s) => String(s.rollNo || '').trim().toLowerCase() === clean.rollNo.toLowerCase()
  );

  if (existing) {
    const emailMatches = String(existing.email || '').trim().toLowerCase() === String(email || '').trim().toLowerCase();
    const taken = users.some((u) => u.id !== userId && u.student_id && String(u.student_id) === String(existing.id));
    if (!emailMatches || taken) {
      throw new Error('Roll number already registered to another student');
    }
    if (clean.photo && !existing.photo) {
      writeStudentsLocal(
        students.map((s) => (String(s.id) === String(existing.id) ? { ...s, photo: clean.photo } : s))
      );
    }
    writeLocalUsers(users.map((u) => (
      u.id === userId
        ? { ...u, student_id: String(existing.id), avatar_url: clean.photo || u.avatar_url || '', pendingStudent: null }
        : u
    )));
    return String(existing.id);
  }

  const newId = `stu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const createdStudent = {
    id: newId,
    name: String(fullName || '').trim() || email,
    rollNo: clean.rollNo,
    email: String(email || '').trim().toLowerCase(),
    branch: 'Pending',
    semester: 1,
    cgpa: 0,
    photo: clean.photo,
    projects: 0,
    internships: 0,
    skills: [],
    timeline: [],
    createdAt: new Date().toISOString(),
  };

  writeStudentsLocal([createdStudent, ...students]);
  writeLocalUsers(users.map((u) => (
    u.id === userId
      ? { ...u, student_id: newId, avatar_url: clean.photo || u.avatar_url || '', pendingStudent: null }
      : u
  )));
  return newId;
}

export async function onboardStudentAccount({ userId, fullName, email, details }) {
  if (!isSupabaseConfigured || !supabase) {
    return onboardStudentLocal({ userId, fullName, email, details });
  }
  const clean = normalizeStudentDetails(details);
  if (!clean.rollNo) return null;

  const { data, error } = await supabase.rpc('claim_or_create_student', {
    roll: clean.rollNo,
    p_name: String(fullName || '').trim(),
    p_branch: 'Pending',
    p_semester: 1,
    p_cgpa: 0,
    p_projects: 0,
    p_internships: 0,
    p_skills: [],
    p_initial_records: [],
  });
  if (error) throw new Error(error.message || 'Could not create student profile.');
  if (data && clean.photo) {
    try {
      await updateStudentRecord(data, { photo: clean.photo });
    } catch {
      // Non-fatal if student row already has a photo or policy restricts update.
    }
  }
  return data || null;
}
