/*
 * Profile Semesters tab showing read-only student views and optional Admin editor.
 * Course concept: Component reuse across roles (studentId prop), role-gated editing.
 */
import { useState, useEffect, useCallback } from 'react';
import { getSemestersForStudent, getClassStats, getSubjectAverages } from '../../services/semesterService.js';
import { useStudents } from '../../context/StudentContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Loader from '../Loader.jsx';
import ErrorMessage from '../ErrorMessage.jsx';
import StudentPortalHeader from './StudentPortalHeader.jsx';
import StudentOverviewPanel from './StudentOverviewPanel.jsx';
import StudentSemesterPanel from './StudentSemesterPanel.jsx';
import SemesterEditor from '../admin/SemesterEditor.jsx';

function ProfileSemestersTab({ studentId, student, allowEdit = false }) {
  const { reloadStudents } = useStudents();
  const { showToast } = useToast();
  const [activeSubTab, setActiveSubTab] = useState('overview');
  const [records, setRecords] = useState([]);
  const [classStats, setClassStats] = useState(null);
  const [subjectAvgs, setSubjectAvgs] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSemesters = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const sems = await getSemestersForStudent(studentId);
      setRecords(sems);
      const targetSem = activeSubTab === 'overview'
        ? (sems[sems.length - 1]?.semester || 1)
        : Number(activeSubTab);
      const [stats, avgs] = await Promise.all([
        getClassStats(targetSem, studentId),
        getSubjectAverages(targetSem),
      ]);
      setClassStats(stats);
      setSubjectAvgs(avgs);
    } catch (err) {
      setError(err.message || 'Failed to load semesters.');
    } finally {
      setLoading(false);
    }
  }, [studentId, activeSubTab]);

  useEffect(() => {
    loadSemesters();
  }, [loadSemesters]);

  async function handleSaved(res) {
    setRecords(res.records);
    await reloadStudents();
    showToast(`Saved semester · CGPA ${res.cgpa.toFixed(2)}`);
  }

  if (loading) return <Loader message="Loading semesters..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadSemesters} />;

  const selectedRecord = activeSubTab === 'overview'
    ? null
    : records.find((r) => Number(r.semester) === Number(activeSubTab)) || null;

  return (
    <div className="portal-panel">
      <StudentPortalHeader student={student} activeTab={activeSubTab} onSelectTab={setActiveSubTab} />

      {activeSubTab === 'overview' ? (
        <StudentOverviewPanel student={student} records={records} classStats={classStats} isSelf={false} />
      ) : (
        <StudentSemesterPanel
          record={selectedRecord}
          allRecords={records}
          classStats={classStats}
          subjectAverages={subjectAvgs}
          isSelf={false}
          wrappedTo={`/wrapped/${studentId}/${activeSubTab}`}
        />
      )}

      {allowEdit && (
        <SemesterEditor studentId={studentId} records={records} onSaved={handleSaved} />
      )}
    </div>
  );
}

export default ProfileSemestersTab;
