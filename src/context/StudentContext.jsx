/*
 * Context provider managing the student list and CRUD actions.
 * Course concept: Context API, ES6 spread updates, localStorage persistence.
 */
import { createContext, useContext, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage.js';
import sampleStudents from '../utils/sampleStudents.js';

const StudentContext = createContext(null);

export function StudentProvider({ children }) {
  const [students, setStudents] = useLocalStorage('nodus_students', sampleStudents);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function reloadStudents() {
    setIsLoading(false);
    setErrorMessage('');
  }

  async function addStudent(studentData) {
    const newStudent = {
      ...studentData,
      id: String(Date.now()),
      timeline: studentData.timeline || [],
      createdAt: new Date().toISOString(),
    };
    setStudents((prev) => [newStudent, ...prev]);
    return newStudent;
  }

  async function updateStudent(id, changes) {
    setStudents((prev) =>
      prev.map((student) =>
        String(student.id) === String(id) ? { ...student, ...changes } : student
      )
    );
  }

  async function deleteStudent(id) {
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
