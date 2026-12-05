/*
 * Context provider managing student state through studentService with loading/error states.
 * Course concept: Context API, useEffect on mount, async/await error handling.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getAllStudents,
  createStudent,
  updateStudentRecord,
  deleteStudentRecord,
} from '../services/studentService.js';

const StudentContext = createContext(null);

export function StudentProvider({ children }) {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const reloadStudents = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await getAllStudents();
      setStudents(data);
    } catch (error) {
      setErrorMessage(error.message || 'Unable to load students.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    reloadStudents();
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
