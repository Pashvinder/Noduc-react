/*
 * Context provider managing student state with strict role-scoped loading.
 * Course concept: Context API, role-scoped data fetching, async/await error handling.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext.jsx';
import { isSupabaseConfigured } from '../services/supabase.js';
import {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudentRecord,
  deleteStudentRecord,
} from '../services/studentService.js';

const StudentContext = createContext(null);

export function StudentProvider({ children }) {
  const { role, profile, isLoading: authLoading } = useAuth();
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const studentId = profile ? profile.student_id : null;

  const reloadStudents = useCallback(async () => {
    if (authLoading) return;
    setIsLoading(true);
    setErrorMessage('');
    try {
      if (role === 'student') {
        if (!studentId) {
          setStudents([]);
          return;
        }
        const own = await getStudentById(studentId);
        setStudents(own ? [own] : []);
        return;
      }
      if (!role && isSupabaseConfigured) {
        setStudents([]);
        return;
      }
      const data = await getAllStudents();
      setStudents(data);
    } catch (error) {
      setErrorMessage(error.message || 'Load failed');
    } finally {
      setIsLoading(false);
    }
  }, [authLoading, role, studentId]);

  useEffect(() => {
    reloadStudents();
  }, [reloadStudents]);

  useEffect(() => {
    if (isSupabaseConfigured) return undefined;
    function handleStorage(event) {
      if (event.key === 'nodus_students' || event.key === null) {
        reloadStudents();
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [reloadStudents]);

  async function addStudent(studentData) {
    const created = await createStudent(studentData);
    setStudents((prev) => [created, ...prev]);
    return created;
  }

  async function updateStudent(id, changes) {
    const updated = await updateStudentRecord(id, changes);
    setStudents((prev) =>
      prev.map((student) =>
        String(student.id) === String(id) ? { ...student, ...updated } : student
      )
    );
    return updated;
  }

  async function deleteStudent(id) {
    await deleteStudentRecord(id);
    setStudents((prev) =>
      prev.filter((student) => String(student.id) !== String(id))
    );
  }

  return (
    <StudentContext.Provider
      value={{
        students,
        isLoading,
        errorMessage,
        addStudent,
        updateStudent,
        deleteStudent,
        reloadStudents,
      }}
    >
      {children}
    </StudentContext.Provider>
  );
}

export function useStudents() {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error('useStudents must be used inside StudentProvider');
  }
  return context;
}
