/*
 * Profile Semesters tab showing student semester views and Admin/User '+' add & editor.
 * Course concept: Component reuse across roles, controlled '+' add-semester sync.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { getSemestersForStudent, getClassStats, getSubjectAverages } from '../../services/semesterService.js';
import { useStudents } from '../../context/StudentContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Button from '../Button.jsx';
import Loader from '../Loader.jsx';
import ErrorMessage from '../ErrorMessage.jsx';
import StudentPortalHeader from './StudentPortalHeader.jsx';
import StudentOverviewPanel from './StudentOverviewPanel.jsx';
import StudentSemesterPanel from './StudentSemesterPanel.jsx';
import SemesterEditor from '../admin/SemesterEditor.jsx';
import SemesterImportModal from '../admin/SemesterImportModal.jsx';

function ProfileSemestersTab({ studentId, student, allowEdit = false }) {
  const { students, reloadStudents } = useStudents();
  const { showToast } = useToast();
  const [activeSubTab, setActiveSubTab] = useState('overview');
  const [editorSem, setEditorSem] = useState(1);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [records, setRecords] = useState([]);
  const [classStats, setClassStats] = useState(null);
  const [subjectAvgs, setSubjectAvgs] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const editorRef = useRef(null);

  const loadSemesters = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const sems = await getSemestersForStudent(studentId);
      setRecords(sems);
    } catch (err) {
      setError(err.message || 'Failed to load semesters.');
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    loadSemesters();
  }, [loadSemesters]);

  useEffect(() => {
    if (loading) return undefined;
    let active = true;
    const targetSem = activeSubTab === 'overview'
      ? (records[records.length - 1]?.semester || 1)
      : Number(activeSubTab);
    Promise.all([
      getClassStats(targetSem, studentId),
      getSubjectAverages(targetSem),
    ])
      .then(([stats, avgs]) => {
        if (!active) return;
        setClassStats(stats);
        setSubjectAvgs(avgs);
      })
      .catch(() => {
        if (!active) return;
        setClassStats(null);
        setSubjectAvgs({});
      });
    return () => { active = false; };
  }, [loading, studentId, activeSubTab, records]);

  function handleSelectTab(tab) {
    setActiveSubTab(tab);
    if (typeof tab === 'number') {
      setEditorSem(tab);
    }
  }

  function handleAddNextSemester(nextSem) {
    setActiveSubTab(nextSem);
    setEditorSem(nextSem);
    window.setTimeout(() => {
      if (editorRef.current && typeof editorRef.current.scrollIntoView === 'function') {
        editorRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 50);
  }

  async function handleSaved(res) {
    setRecords(res.records);
    await reloadStudents();
    showToast(`Saved Sem ${res.saved?.semester || editorSem} · CGPA ${res.cgpa.toFixed(2)}`);
  }

  async function handleDeleted(res, deletedSem) {
    setRecords(res.records);
    await reloadStudents();
    if (Number(activeSubTab) === Number(deletedSem)) {
      setActiveSubTab('overview');
    }
    showToast(`Deleted Sem ${deletedSem} · CGPA ${res.cgpa.toFixed(2)}`);
  }

  async function handleCsvImported(result) {
    await loadSemesters();
    await reloadStudents();
    showToast(`Imported ${result.importedCount} semester(s)`);
  }

  if (loading) return <Loader message="Loading semesters..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadSemesters} />;

  const selectedRecord = activeSubTab === 'overview'
    ? null
    : records.find((r) => Number(r.semester) === Number(activeSubTab)) || null;

  return (
    <div className="portal-panel">
      <StudentPortalHeader
        student={student}
        records={records}
        activeTab={activeSubTab}
        onSelectTab={handleSelectTab}
        onAddSemester={allowEdit ? handleAddNextSemester : null}
      />

      {activeSubTab === 'overview' ? (
        <StudentOverviewPanel student={student} records={records} classStats={classStats} isSelf={false} />
      ) : (
        <StudentSemesterPanel
          record={selectedRecord}
          allRecords={records}
          classStats={classStats}
          subjectAverages={subjectAvgs}
          isSelf={false}
          wrappedTo={selectedRecord ? `/wrapped/${studentId}/${activeSubTab}` : ''}
        />
      )}

      {allowEdit && (
        <>
          <div className="portal-actions-row">
            <Button type="button" variant="secondary" size="small" onClick={() => setIsImportOpen(true)}>
              <FileSpreadsheet size={15} />
              <span>Import semesters CSV</span>
            </Button>
          </div>
          <SemesterEditor
            studentId={studentId}
            records={records}
            selectedSemester={editorSem}
            onSemesterChange={setEditorSem}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
            editorRef={editorRef}
          />
          <SemesterImportModal
            isOpen={isImportOpen}
            onClose={() => setIsImportOpen(false)}
            students={students && students.length > 0 ? students : [student]}
            onImported={handleCsvImported}
          />
        </>
      )}
    </div>
  );
}

export default ProfileSemestersTab;
