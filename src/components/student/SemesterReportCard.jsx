/*
 * Printable semester report card with logo, student metadata, subjects, and alerts.
 * Course concept: Print-ready component composition, derived academic summaries.
 */
import { calculateSgpa, calculateCgpa } from '../../utils/semesterStats.js';
import { getAlerts } from '../../utils/semesterAlerts.js';
import Logo from '../Logo.jsx';
import SubjectTable from './SubjectTable.jsx';
import { AlertsStrip } from './AlertsStrip.jsx';

function SemesterReportCard({ student, record, allRecords, generatedDate }) {
  if (!record) return null;

  const sgpa = record.sgpa !== null && record.sgpa !== undefined ? record.sgpa : calculateSgpa(record.subjects);
  const cgpa = calculateCgpa(allRecords);
  const alerts = getAlerts([record]);

  return (
    <article className="card report-sheet">
      <header className="report-sheet-header">
        <div>
          <Logo size={24} />
          <h2>Semester {record.semester} Report Card</h2>
          <p className="student-portal-meta">
            {student.name} · {student.rollNo} · {student.branch}
          </p>
        </div>
        <div className="student-portal-meta tabular-nums">
          <span>Generated: {generatedDate}</span>
        </div>
      </header>

      <div className="report-meta-grid tabular-nums">
        <div className="report-meta-item">
          <span className="report-meta-label">Semester</span>
          <strong>Sem {record.semester}</strong>
        </div>
        <div className="report-meta-item">
          <span className="report-meta-label">SGPA</span>
          <strong>{sgpa !== null ? sgpa : 'Pending'}</strong>
        </div>
        <div className="report-meta-item">
          <span className="report-meta-label">CGPA</span>
          <strong>{cgpa.toFixed(2)}</strong>
        </div>
        <div className="report-meta-item">
          <span className="report-meta-label">Attendance</span>
          <strong>{record.attendance ?? 0}%</strong>
        </div>
      </div>

      <SubjectTable subjects={record.subjects} />
      <AlertsStrip alerts={alerts} />
    </article>
  );
}

export default SemesterReportCard;
