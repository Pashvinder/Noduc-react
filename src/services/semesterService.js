/*
 * CRUD, bulk import, and anonymous class-stats service for semester_records with localStorage fallback.
 * Course concept: Supabase queries/RPCs, derived CGPA & semester sync, privacy aggregation.
 */
import { supabase, isSupabaseConfigured } from './supabase.js';
import { getStudentById, updateStudentRecord } from './studentService.js';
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

function resolveOverallAttendance(attendance, subjects) {
  if (attendance !== undefined && attendance !== null && attendance !== '' && !Number.isNaN(Number(attendance))) {
    return Number(attendance);
  }
  return averageAttendance([{ subjects }]);
}

async function syncStudentAcademicSummary(studentId, knownSemester = 1) {
  const allStudentRecords = await getSemestersForStudent(studentId);
  const nextCgpa = calculateCgpa(allStudentRecords);
  const maxRecordSem = allStudentRecords.reduce(
    (max, r) => Math.max(max, Number(r.semester) || 1),
    1
  );
  let baseSem = Number(knownSemester) || 1;
  try {
    const existing = await getStudentById(studentId);
    if (existing && existing.semester) {
      baseSem = Math.max(baseSem, Number(existing.semester) || 1);
    }
  } catch {
    // Use knownSemester fallback if lookup fails.
  }
  const nextSemester = Math.min(8, Math.max(1, baseSem, maxRecordSem));
  await updateStudentRecord(studentId, { cgpa: nextCgpa, semester: nextSemester });
  return { cgpa: nextCgpa, semester: nextSemester, records: allStudentRecords };
}

export async function upsertSemesterRecord({ studentId, semester, attendance, subjects }) {
  const sgpa = calculateSgpa(subjects);
  const overallAtt = resolveOverallAttendance(attendance, subjects);
  const semNum = Math.max(1, Math.min(8, Number(semester) || 1));

  const payload = {
    student_id: studentId,
    semester: semNum,
    sgpa,
    attendance: overallAtt,
    subjects: subjects || [],
  };

  let saved;
  if (!isSupabaseConfigured || !supabase) {
    const all = readLocalSemesters();
    const idx = all.findIndex(
      (r) => String(r.student_id) === String(studentId) && Number(r.semester) === semNum
    );
    saved = idx >= 0
      ? { ...all[idx], ...payload }
      : { ...payload, id: `sem-${studentId}-${semNum}-${Date.now()}` };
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

  const summary = await syncStudentAcademicSummary(studentId, semNum);
  return { saved, ...summary };
}

export async function deleteSemesterRecord(studentId, semester) {
  const semNum = Number(semester);
  if (!studentId || !semNum) return null;

  if (!isSupabaseConfigured || !supabase) {
    const all = readLocalSemesters();
    const filtered = all.filter(
      (r) => !(String(r.student_id) === String(studentId) && Number(r.semester) === semNum)
    );
    writeLocalSemesters(filtered);
  } else {
    const { error } = await supabase
      .from('semester_records')
      .delete()
      .eq('student_id', studentId)
      .eq('semester', semNum);
    if (error) throw new Error(error.message || 'Failed to delete semester.');
  }

  const allStudentRecords = await getSemestersForStudent(studentId);
  const nextCgpa = calculateCgpa(allStudentRecords);
  const maxRecordSem = allStudentRecords.reduce(
    (max, r) => Math.max(max, Number(r.semester) || 1),
    1
  );
  const nextSemester = Math.min(8, Math.max(1, maxRecordSem));
  await updateStudentRecord(studentId, { cgpa: nextCgpa, semester: nextSemester });
  return { cgpa: nextCgpa, semester: nextSemester, records: allStudentRecords };
}

export async function importSemesterRecordsBatch(entries = [], students = []) {
  if (!Array.isArray(entries) || entries.length === 0) {
    return { importedCount: 0, studentCount: 0 };
  }

  const payloads = entries.map((entry) => {
    const subjects = Array.isArray(entry.subjects) ? entry.subjects : [];
    const semNum = Math.max(1, Math.min(8, Number(entry.semester) || 1));
    return {
      student_id: entry.studentId,
      semester: semNum,
      sgpa: calculateSgpa(subjects),
      attendance: resolveOverallAttendance(entry.attendance, subjects),
      subjects,
    };
  });

  if (!isSupabaseConfigured || !supabase) {
    const current = [...readLocalSemesters()];
    for (let i = 0; i < payloads.length; i += 1) {
      const p = payloads[i];
      const idx = current.findIndex(
        (r) => String(r.student_id) === String(p.student_id) && Number(r.semester) === Number(p.semester)
      );
      if (idx >= 0) {
        current[idx] = { ...current[idx], ...p };
      } else {
        current.push({ ...p, id: `sem-${p.student_id}-${p.semester}-${Date.now()}-${i}` });
      }
    }
    writeLocalSemesters(current);
  } else {
    const { error } = await supabase
      .from('semester_records')
      .upsert(payloads, { onConflict: 'student_id,semester' });
    if (error) throw new Error(error.message || 'Failed to import semester records.');
  }

  const affectedStudentIds = [...new Set(payloads.map((p) => String(p.student_id)))];
  for (let i = 0; i < affectedStudentIds.length; i += 1) {
    const sid = affectedStudentIds[i];
    const stu = students.find((s) => String(s.id) === sid);
    await syncStudentAcademicSummary(stu ? stu.id : sid, stu ? stu.semester : 1);
  }

  return {
    importedCount: payloads.length,
    studentCount: affectedStudentIds.length,
  };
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
