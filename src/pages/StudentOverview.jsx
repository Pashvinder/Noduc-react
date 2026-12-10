/*
 * Student Overview route page loading own semester records and anonymous class standing.
 * Course concept: Student-scoped data fetching, loading/error/empty states.
 */
import { useState, useEffect, useCallback } from 'react';
import { useStudents } from '../context/StudentContext.jsx';
import { getSemestersForStudent, getClassStats } from '../services/semesterService.js';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import StudentPortalHeader from '../components/student/StudentPortalHeader.jsx';
import StudentOverviewPanel from '../components/student/StudentOverviewPanel.jsx';
import ProfilePhotoPrompt from '../components/ProfilePhotoPrompt.jsx';
import { UnlinkedStudentNotice } from '../components/student/AlertsStrip.jsx';

function StudentOverview() {
  const { students, isLoading: studentLoading, errorMessage: studentError, reloadStudents } = useStudents();
  const student = students && students[0] ? students[0] : null;
  const [records, setRecords] = useState([]);
  const [classStats, setClassStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (studentLoading) return;
    if (!student) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const sems = await getSemestersForStudent(student.id);
      setRecords(sems);
      const latestWithSgpa = [...sems].reverse().find((r) => r.sgpa !== null && r.sgpa !== undefined);
      if (latestWithSgpa) {
        const stats = await getClassStats(latestWithSgpa.semester, student.id);
        setClassStats(stats);
      } else {
        setClassStats(null);
      }
    } catch (err) {
      setError(err.message || 'Failed to load overview');
    } finally {
      setLoading(false);
    }
  }, [studentLoading, student]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (studentLoading || loading) return <Loader message="Loading overview..." />;
  if (studentError) return <ErrorMessage message={studentError} onRetry={reloadStudents} />;
  if (!student) return <UnlinkedStudentNotice />;
  if (error) return <ErrorMessage message={error} onRetry={loadData} />;

  return (
    <section className="page-section">
      <ProfilePhotoPrompt />
      <StudentPortalHeader student={student} activeTab="overview" />
      <StudentOverviewPanel student={student} records={records} classStats={classStats} isSelf />
    </section>
  );
}

export default StudentOverview;
