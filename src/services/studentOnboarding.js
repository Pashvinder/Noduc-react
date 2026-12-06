/*
 * Automatically links or creates a student profile and starter semester records on signup.
 * Course concept: Onboarding workflow, Supabase SECURITY DEFINER RPC, localStorage sync.
 */
import { supabase, isSupabaseConfigured } from './supabase.js';
import sampleStudents from '../utils/sampleStudents.js';
import sampleSemesters from '../utils/sampleSemesters.js';
import { parseSkillsText } from '../utils/skillsText.js';
import { buildStarterSemesters } from '../utils/starterSemesters.js';
import { ensureDemoUsers, writeLocalUsers } from './localAuthSeed.js';

const STUDENTS_KEY = 'nodus_students';
const SEMESTERS_KEY = 'nodus_db_semesters';

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
    window.localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors.
  }
}

export function normalizeStudentDetails(details = {}) {
  const skills = Array.isArray(details.skills)
    ? details.skills
    : parseSkillsText(details.skillsText || '');
  return {
    rollNo: String(details.rollNo || '').trim(),
    branch: String(details.branch || 'CSE').trim() || 'CSE',
    semester: Math.max(1, Math.min(8, parseInt(details.semester, 10) || 1)),
    cgpa: Math.max(0, Math.min(10, Number(details.cgpa) || 0)),
    attendance: Math.max(0, Math.min(100, Number(details.attendance) || 85)),
    projects: Math.max(0, parseInt(details.projects, 10) || 0),
    internships: Math.max(0, parseInt(details.internships, 10) || 0),
    skills,
  };
}

export async function onboardStudentLocal({ userId, fullName, email, details }) {
  const clean = normalizeStudentDetails(details);
  if (!clean.rollNo) return null;

  const users = await ensureDemoUsers();
  const students = readJson(STUDENTS_KEY, sampleStudents);
  const existing = students.find(
    (s) => String(s.rollNo || '').trim().toLowerCase() === clean.rollNo.toLowerCase()
  );

  if (existing) {
    const emailMatches = String(existing.email || '').trim().toLowerCase() === String(email || '').trim().toLowerCase();
    const taken = users.some((u) => u.id !== userId && u.student_id && String(u.student_id) === String(existing.id));
    if (!emailMatches || taken) {
      throw new Error('Roll number already registered to another student');
    }
    writeLocalUsers(users.map((u) => (u.id === userId ? { ...u, student_id: String(existing.id), pendingStudent: null } : u)));
    return String(existing.id);
  }

  const newId = `stu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const createdStudent = {
    id: newId,
    name: String(fullName || '').trim() || email,
    rollNo: clean.rollNo,
    email: String(email || '').trim().toLowerCase(),
    branch: clean.branch,
    semester: clean.semester,
    cgpa: clean.cgpa,
    photo: '',
    projects: clean.projects,
    internships: clean.internships,
    skills: clean.skills,
    timeline: [{ date: new Date().toISOString().slice(0, 10), title: 'Joined Nodus', description: `${clean.branch} - Semester ${clean.semester}` }],
    createdAt: new Date().toISOString(),
  };

  writeJson(STUDENTS_KEY, [createdStudent, ...students]);
  const existingSemesters = readJson(SEMESTERS_KEY, sampleSemesters);
  const starter = buildStarterSemesters({
    studentId: newId,
    semester: clean.semester,
    cgpa: clean.cgpa,
    attendance: clean.attendance,
  });
  writeJson(SEMESTERS_KEY, [...existingSemesters, ...starter]);
  writeLocalUsers(users.map((u) => (u.id === userId ? { ...u, student_id: newId, pendingStudent: null } : u)));
  return newId;
}

export async function onboardStudentAccount({ userId, fullName, email, details }) {
  if (!isSupabaseConfigured || !supabase) {
    return onboardStudentLocal({ userId, fullName, email, details });
  }
  const clean = normalizeStudentDetails(details);
  if (!clean.rollNo) return null;
  const initialRecords = buildStarterSemesters({
    semester: clean.semester,
    cgpa: clean.cgpa,
    attendance: clean.attendance,
  }).map((r) => ({ semester: r.semester, sgpa: r.sgpa, attendance: r.attendance, subjects: r.subjects }));

  const { data, error } = await supabase.rpc('claim_or_create_student', {
    roll: clean.rollNo,
    p_name: String(fullName || '').trim(),
    p_branch: clean.branch,
    p_semester: clean.semester,
    p_cgpa: clean.cgpa,
    p_projects: clean.projects,
    p_internships: clean.internships,
    p_skills: clean.skills,
    p_initial_records: initialRecords,
  });
  if (error) throw new Error(error.message || 'Could not create student profile.');
  return data || null;
}
