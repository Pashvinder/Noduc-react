/*
 * Reusable single-semester detail panel with tiles, subject table, charts, and tips.
 * Course concept: Derived metrics, grouped SVG charts, privacy-safe averages.
 */
import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, Award, BookOpen, Percent, TrendingUp, Printer, Download, Play } from 'lucide-react';
import { calculateSgpa, totalCredits, compareWithPrevious, getSubjectResult } from '../../utils/semesterStats.js';
import { bestAndWeakSubjects } from '../../utils/semesterAlerts.js';
import { ATTENDANCE_MIN } from '../../utils/gradeScale.js';
import MiniStat from '../charts/MiniStat.jsx';
import BarChart from '../charts/BarChart.jsx';
import Button from '../Button.jsx';
import EmptyState from '../EmptyState.jsx';
import SubjectTable from './SubjectTable.jsx';
import StudyTipsCard from './StudyTipsCard.jsx';
import '../../styles/WrapBanner.css';

function StudentSemesterPanel({
  record,
  allRecords = [],
  classStats = null,
  subjectAverages = {},
  isSelf = false,
  wrappedTo = '',
  onPrintReport = null,
  onDownloadCsv = null,
}) {
  const location = useLocation();
  if (!record) {
    return <EmptyState title="No semester data" description="Marks for this semester are not added yet." />;
  }

  const subjects = Array.isArray(record.subjects) ? record.subjects : [];
  const sem = Number(record.semester);
  const sgpa = record.sgpa !== null && record.sgpa !== undefined ? Number(record.sgpa) : calculateSgpa(subjects);
  const credits = totalCredits([record]);
  const prevRec = allRecords.find((r) => Number(r.semester) === sem - 1);
  const sgpaDelta = compareWithPrevious(allRecords, sem);
  const creditsDelta = prevRec ? credits - totalCredits([prevRec]) : null;
  const { best, weak } = bestAndWeakSubjects(subjects);
  const lowAtt = subjects.filter((s) => Number(s.attendance) < ATTENDANCE_MIN);

  const marksData = subjects.map((s) => {
    const res = getSubjectResult(s);
    const avg = subjectAverages && subjectAverages[s.code] !== undefined ? subjectAverages[s.code] : null;
    return { label: s.code, value: res.total ?? 0, marker: avg };
  });

  const groupedData = subjects.map((s) => ({
    label: s.code,
    values: { internal: Number(s.internal) || 0, external: s.external === null ? 0 : Number(s.external) || 0 },
  }));

  const attData = subjects.map((s) => ({
    label: s.code,
    value: Number(s.attendance) || 0,
    warning: Number(s.attendance) < ATTENDANCE_MIN,
  }));

  return (
    <div className="portal-panel">
      <div className="portal-kpi-grid">
        <MiniStat label="SGPA" value={sgpa !== null ? sgpa : 'Pending'} icon={Award} tone="success" />
        <MiniStat label="Credits" value={credits} sub="Earned" icon={BookOpen} />
        <MiniStat label="Attendance" value={`${record.attendance ?? 0}%`} icon={Percent} tone={Number(record.attendance) < ATTENDANCE_MIN ? 'danger' : 'default'} />
        {sem > 1 && <MiniStat label="vs Prev Sem" value={sgpaDelta !== null ? (sgpaDelta >= 0 ? `+${sgpaDelta}` : sgpaDelta) : 'N/A'} delta={sgpaDelta} icon={TrendingUp} />}
        {classStats && classStats.student_count >= 5 && <MiniStat label="Class avg SGPA" value={classStats.avg_sgpa} sub={`${classStats.student_count} students`} />}
      </div>

      {(isSelf || wrappedTo) && (
        <div className="portal-actions-row">
          {(wrappedTo || isSelf) && (
            <Link
              to={wrappedTo || `/me/wrapped/${sem}`}
              state={{ from: `${location.pathname}${location.search || ''}` }}
              className="wrap-inline-link"
            >
              <Play size={14} aria-hidden="true" />
              <span>Play wrapped</span>
            </Link>
          )}
          {isSelf && onPrintReport && <Button variant="secondary" size="small" onClick={onPrintReport}><Printer size={15} /><span>Print report</span></Button>}
          {isSelf && onDownloadCsv && <Button variant="secondary" size="small" onClick={onDownloadCsv}><Download size={15} /><span>Download CSV</span></Button>}
        </div>
      )}

      <section className="card portal-panel">
        <h2>Subjects</h2>
        <SubjectTable subjects={subjects} />
      </section>

      <div className="portal-two-col">
        <section className="card portal-panel">
          <h2>Marks per subject</h2>
          <BarChart data={marksData} maxY={100} ariaLabel="Subject total marks" markerLabel={Object.keys(subjectAverages || {}).length > 0 ? 'Class avg' : ''} />
        </section>
        <section className="card portal-panel">
          <h2>Internal vs external</h2>
          <BarChart data={groupedData} maxY={60} ariaLabel="Internal vs external marks" series={[{ key: 'internal', label: 'Internal (40)', color: 'var(--primary)' }, { key: 'external', label: 'External (60)', color: 'var(--accent)', hatched: true }]} />
        </section>
      </div>

      <section className="card portal-panel">
        <h2>Subject attendance</h2>
        <BarChart data={attData} maxY={100} ariaLabel="Attendance percentage by subject" referenceLine={{ value: 75, label: '75% min' }} />
        {lowAtt.length > 0 && (
          <div className="alerts-stack">
            {lowAtt.map((s) => (
              <div key={s.code} className="alert-card alert-card-warning">
                <AlertTriangle size={16} aria-hidden="true" />
                <span>Below 75%: {s.name} ({s.attendance}%)</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="portal-two-col">
        <section className="card portal-panel">
          <h2>Strengths and focus</h2>
          <p className="student-portal-meta">{best.length > 0 ? `Strongest: ${best.map((s) => `${s.name} (${s.total}/100)`).join(' and ')}.` : 'No completed subjects yet.'}</p>
          <p className="student-portal-meta">{weak.length > 0 ? `Needs focus: ${weak.map((s) => `${s.name} (${s.total}/100)`).join(' and ')}.` : 'Focus areas appear once marks are finalized.'}</p>
        </section>
        {sem > 1 && (
          <section className="card portal-panel">
            <h2>Compare with Sem {sem - 1}</h2>
            <p className="student-portal-meta tabular-nums">SGPA change: <strong>{sgpaDelta !== null ? (sgpaDelta >= 0 ? `+${sgpaDelta}` : sgpaDelta) : 'Pending'}</strong></p>
            <p className="student-portal-meta tabular-nums">Credits change: <strong>{creditsDelta !== null ? (creditsDelta >= 0 ? `+${creditsDelta}` : creditsDelta) : 'N/A'}</strong></p>
          </section>
        )}
      </div>

      {isSelf && <StudyTipsCard semester={sem} weakSubjects={weak} lowAttendance={lowAtt} />}
    </div>
  );
}

export default StudentSemesterPanel;
