/*
 * Student Reports page listing per-semester cards and full consolidated progress report.
 * Course concept: Print stylesheet integration, query params, async loading states.
 */
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Printer, Download, Play } from 'lucide-react';
import { useStudents } from '../context/StudentContext.jsx';
import { getSemestersForStudent } from '../services/semesterService.js';
import { calculateSgpa } from '../utils/semesterStats.js';
import { buildSubjectsCsv, downloadCsvFile } from '../utils/csv.js';
import Button from '../components/Button.jsx';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SemesterReportCard from '../components/student/SemesterReportCard.jsx';
import ProgressReportCard from '../components/student/ProgressReportCard.jsx';
import { UnlinkedStudentNotice } from '../components/student/AlertsStrip.jsx';
import '../styles/WrapBanner.css';

function StudentReports() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { students, isLoading: studentLoading, errorMessage: studentError, reloadStudents } = useStudents();
  const student = students && students[0] ? students[0] : null;
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generatedDate] = useState(() => new Date().toLocaleDateString('en-IN'));

  const semParam = searchParams.get('sem');
  const selectedMode = semParam || 'full';

  const loadRecords = useCallback(async () => {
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
    } catch (err) {
      setError(err.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, [studentLoading, student]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  if (studentLoading || loading) return <Loader message="Loading reports..." />;
  if (studentError) return <ErrorMessage message={studentError} onRetry={reloadStudents} />;
  if (!student) return <UnlinkedStudentNotice />;
  if (error) return <ErrorMessage message={error} onRetry={loadRecords} />;

  const available = records.filter((r) => Number(r.semester) <= Number(student.semester || 1));
  const selectedRecord = available.find((r) => String(r.semester) === String(selectedMode)) || null;

  function handleDownloadCsv() {
    const targetRecords = selectedMode !== 'full' && selectedRecord ? [selectedRecord] : available;
    const suffix = selectedMode !== 'full' && selectedRecord ? `sem${selectedRecord.semester}` : 'all-semesters';
    const csv = buildSubjectsCsv(student, targetRecords);
    downloadCsvFile(`nodus-${student.rollNo}-${suffix}.csv`, csv);
  }

  return (
    <section className="page-section">
      <header className="page-header no-print">
        <div>
          <h1>Reports</h1>
          <p className="student-portal-meta">Select a semester card or full progress report to print</p>
        </div>
        <div className="portal-actions-row">
          {available.length > 0 && (
            <Link
              to={selectedRecord ? `/me/wrapped/${selectedRecord.semester}` : '/me/wrapped/all'}
              state={{ from: selectedRecord ? `/me/reports?sem=${selectedRecord.semester}` : '/me/reports' }}
              className="wrap-inline-link"
            >
              <Play size={14} aria-hidden="true" />
              <span>Play wrapped</span>
            </Link>
          )}
          {available.length > 0 && (
            <Button variant="secondary" size="small" onClick={handleDownloadCsv}>
              <Download size={15} />
              <span>Download CSV</span>
            </Button>
          )}
          <Button variant="primary" size="small" onClick={() => window.print()}>
            <Printer size={15} />
            <span>Print / Save as PDF</span>
          </Button>
        </div>
      </header>

      {available.length === 0 ? (
        <EmptyState title="No semester records" description="Reports appear once semester marks are added." />
      ) : (
        <>
          <div className="reports-picker-grid no-print">
            {available.map((rec) => {
              const isSelected = String(rec.semester) === String(selectedMode);
              const sgpa = rec.sgpa ?? calculateSgpa(rec.subjects);
              return (
                <button
                  key={rec.semester}
                  type="button"
                  onClick={() => setSearchParams({ sem: String(rec.semester) })}
                  className={isSelected ? 'report-pick-btn report-pick-active' : 'report-pick-btn'}
                >
                  <span className="report-pick-title">Semester {rec.semester} Report</span>
                  <span className="report-pick-meta tabular-nums">
                    SGPA: {sgpa !== null ? sgpa : 'Pending'} · Attendance: {rec.attendance ?? 0}%
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className={selectedMode === 'full' ? 'report-pick-btn report-pick-active' : 'report-pick-btn'}
            >
              <span className="report-pick-title">Full progress report</span>
              <span className="report-pick-meta">{available.length} semester(s) summary</span>
            </button>
          </div>

          {selectedMode !== 'full' && selectedRecord ? (
            <SemesterReportCard student={student} record={selectedRecord} allRecords={available} generatedDate={generatedDate} />
          ) : (
            <ProgressReportCard student={student} records={available} generatedDate={generatedDate} />
          )}
        </>
      )}
    </section>
  );
}

export default StudentReports;
