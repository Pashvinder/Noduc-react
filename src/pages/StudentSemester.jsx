/*
 * Student Semester route page reading :sem with useParams and rendering semester details.
 * Course concept: React Router useParams validation, 404 for invalid sem, async loading.
 */
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStudents } from '../context/StudentContext.jsx';
import { getSemestersForStudent, getClassStats, getSubjectAverages } from '../services/semesterService.js';
import { buildSubjectsCsv, downloadCsvFile } from '../utils/csv.js';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import NotFound from './NotFound.jsx';
import StudentPortalHeader from '../components/student/StudentPortalHeader.jsx';
import StudentSemesterPanel from '../components/student/StudentSemesterPanel.jsx';
import { UnlinkedStudentNotice } from '../components/student/AlertsStrip.jsx';

function StudentSemester() {
  const { sem } = useParams();
  const navigate = useNavigate();
  const { students, isLoading: studentLoading, errorMessage: studentError, reloadStudents } = useStudents();
  const student = students && students[0] ? students[0] : null;
  const semNum = Number(sem);
  const maxSem = student ? Math.max(1, Number(student.semester) || 1) : 8;
  const isValidSem = Number.isInteger(semNum) && semNum >= 1 && semNum <= maxSem;

  const [records, setRecords] = useState([]);
  const [classStats, setClassStats] = useState(null);
  const [subjectAvgs, setSubjectAvgs] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSem = useCallback(async () => {
    if (studentLoading) return;
    if (!student || !isValidSem) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [sems, stats, avgs] = await Promise.all([
        getSemestersForStudent(student.id),
        getClassStats(semNum, student.id),
        getSubjectAverages(semNum),
      ]);
      setRecords(sems);
      setClassStats(stats);
      setSubjectAvgs(avgs);
    } catch (err) {
      setError(err.message || 'Failed to load semester');
    } finally {
      setLoading(false);
    }
  }, [studentLoading, student, semNum, isValidSem]);

  useEffect(() => {
    loadSem();
  }, [loadSem]);

  if (studentLoading || loading) return <Loader message="Loading semester..." />;
  if (studentError) return <ErrorMessage message={studentError} onRetry={reloadStudents} />;
  if (!student) return <UnlinkedStudentNotice />;
  if (!isValidSem) return <NotFound message="Semester not found." />;
  if (error) return <ErrorMessage message={error} onRetry={loadSem} />;

  const currentRecord = records.find((r) => Number(r.semester) === semNum) || null;

  function handleDownloadCsv() {
    if (!currentRecord) return;
    const csv = buildSubjectsCsv(student, [currentRecord]);
    downloadCsvFile(`nodus-${student.rollNo}-sem${semNum}.csv`, csv);
  }

  return (
    <section className="page-section">
      <StudentPortalHeader student={student} activeTab={semNum} />
      <StudentSemesterPanel
        record={currentRecord}
        allRecords={records}
        classStats={classStats}
        subjectAverages={subjectAvgs}
        isSelf
        onPrintReport={() => navigate(`/me/reports?sem=${semNum}`)}
        onDownloadCsv={currentRecord ? handleDownloadCsv : null}
      />
    </section>
  );
}

export default StudentSemester;
