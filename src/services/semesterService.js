/*
 * CRUD and anonymous class-stats service for semester_records with localStorage fallback.
 * Course concept: Supabase queries/RPCs, derived CGPA recalculation, privacy aggregation.
 */
import { supabase, isSupabaseConfigured } from './supabase.js';
import { updateStudentRecord } from './studentService.js';
import sampleSemesters from '../utils/sampleSemesters.js';
import { calculateSgpa, calculateCgpa, averageAttendance } from '../utils/semesterStats.js';
import { computeLocalClassStats, computeLocalSubjectAverages } from '../utils/localCohortStats.js';

const SEMESTERS_KEY = 'nodus_db_semesters';

function readLocalSemesters() {
  try {
    const raw = window.localStorage.getItem(SEMESTERS_KEY);
    if (raw) return JSON.parse(raw);
    window.localStorage.setItem(SEMESTERS_KEY, JSON.stringify(sampleSemesters));
    return sampleSemesters;
  } catch {
    return sampleSemesters;
  }
}

function writeLocalSemesters(records) {
  try {
    window.localStorage.setItem(SEMESTERS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors.
  }
}

export async function getAllSemesterRecords() {
  if (!isSupabaseConfigured || !supabase) return readLocalSemesters();
  const { data, error } = await supabase
    .from('semester_records')
    .select('*')
    .order('semester', { ascending: true });
  if (error) throw new Error(error.message || 'Failed to load semester records.');
  return data || [];
}

export async function getSemestersForStudent(studentId) {
  if (!studentId) return [];
  if (!isSupabaseConfigured || !supabase) {
    return readLocalSemesters()
      .filter((r) => String(r.student_id) === String(studentId))
      .sort((a, b) => Number(a.semester) - Number(b.semester));
  }
  const { data, error } = await supabase
    .from('semester_records')
    .select('*')
    .eq('student_id', studentId)
    .order('semester', { ascending: true });
  if (error) throw new Error(error.message || 'Failed to load semesters.');
  return data || [];
}

export async function upsertSemesterRecord({ studentId, semester, attendance, subjects }) {
  const sgpa = calculateSgpa(subjects);
  const overallAtt = attendance !== undefined && attendance !== '' && !Number.isNaN(Number(attendance))
    ? Number(attendance)
    : averageAttendance([{ subjects }]);

  const payload = {
    student_id: studentId,
    semester: Number(semester),
    sgpa,
    attendance: overallAtt,
    subjects: subjects || [],
  };

  let saved;
  if (!isSupabaseConfigured || !supabase) {
    const all = readLocalSemesters();
    const idx = all.findIndex(
      (r) => String(r.student_id) === String(studentId) && Number(r.semester) === Number(semester)
    );
    saved = idx >= 0
      ? { ...all[idx], ...payload }
      : { ...payload, id: `sem-${studentId}-${semester}-${Date.now()}` };
    const next = idx >= 0 ? all.map((r, i) => (i === idx ? saved : r)) : [...all, saved];
    writeLocalSemesters(next);
  } else {
    const { data, error } = await supabase
      .from('semester_records')
      .upsert([payload], { onConflict: 'student_id,semester' })
      .select()
      .single();
    if (error) throw new Error(error.message || 'Failed to save semester.');
    saved = data;
  }

  const allStudentRecords = await getSemestersForStudent(studentId);
  const nextCgpa = calculateCgpa(allStudentRecords);
  await updateStudentRecord(studentId, { cgpa: nextCgpa });
  return { saved, cgpa: nextCgpa, records: allStudentRecords };
}

export async function getClassStats(sem, studentId) {
  if (!isSupabaseConfigured || !supabase) {
    return computeLocalClassStats(readLocalSemesters(), sem, studentId);
  }
  const { data, error } = await supabase.rpc('class_stats', { sem: Number(sem) });
  if (error || !Array.isArray(data) || data.length === 0) return null;
  return data[0];
}

export async function getSubjectAverages(sem) {
  if (!isSupabaseConfigured || !supabase) {
    return computeLocalSubjectAverages(readLocalSemesters(), sem);
  }
  const { data, error } = await supabase.rpc('subject_averages', { sem: Number(sem) });
  if (error || !Array.isArray(data)) return {};
  const map = {};
  data.forEach((row) => { map[row.code] = Number(row.avg_total); });
  return map;
}
