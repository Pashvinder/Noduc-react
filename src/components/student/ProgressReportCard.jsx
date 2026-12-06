/*
 * Printable consolidated progress report across all completed and current semesters.
 * Course concept: Summary table, SVG LineChart reuse, print page breaks.
 */
import {
  calculateSgpa,
  calculateCgpa,
  totalCredits,
  countBacklogs,
} from '../../utils/semesterStats.js';
import { bestAndWeakSubjects } from '../../utils/semesterAlerts.js';
import Logo from '../Logo.jsx';
import LineChart from '../charts/LineChart.jsx';

function ProgressReportCard({ student, records = [], generatedDate }) {
  const sorted = [...records].sort((a, b) => Number(a.semester) - Number(b.semester));
  const cgpa = calculateCgpa(sorted);
  const allSubjects = sorted.flatMap((r) => r.subjects || []);
  const { best, weak } = bestAndWeakSubjects(allSubjects);
  const sgpaSeries = sorted
    .map((r) => ({ label: `Sem ${r.semester}`, value: r.sgpa ?? calculateSgpa(r.subjects) }))
    .filter((d) => d.value !== null && d.value !== undefined);

  return (
    <article className="card report-sheet">
      <header className="report-sheet-header">
        <div>
          <Logo size={24} />
          <h2>Consolidated Progress Report</h2>
          <p className="student-portal-meta">
            {student.name} · {student.rollNo} · {student.branch} · Overall CGPA {cgpa.toFixed(2)}
          </p>
        </div>
        <span className="student-portal-meta tabular-nums">Generated: {generatedDate}</span>
      </header>

      <div className="subject-table-wrap">
        <table className="subject-table">
          <thead>
            <tr>
              <th scope="col">Semester</th>
              <th scope="col">SGPA</th>
              <th scope="col">Credits</th>
              <th scope="col">Attendance</th>
              <th scope="col">Backlogs</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((rec) => {
              const sgpa = rec.sgpa ?? calculateSgpa(rec.subjects);
              return (
                <tr key={rec.semester}>
                  <td>Sem {rec.semester}</td>
                  <td className="tabular-nums">{sgpa !== null ? sgpa : 'Pending'}</td>
                  <td className="tabular-nums">{totalCredits([rec])}</td>
                  <td className="tabular-nums">{rec.attendance ?? 0}%</td>
                  <td className="tabular-nums">{countBacklogs([rec])}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {sgpaSeries.length > 0 && (
        <section className="portal-panel print-page-break">
          <h3>SGPA Trend</h3>
          <LineChart data={sgpaSeries} ariaLabel="SGPA trend" referenceValue={cgpa} referenceLabel={`CGPA ${cgpa.toFixed(2)}`} />
        </section>
      )}

      <section className="portal-panel">
        <h3>Strengths and Focus Areas</h3>
        <p className="student-portal-meta">
          {best.length > 0 ? `Strongest: ${best.map((s) => `${s.name} (${s.total}/100)`).join(' and ')}.` : 'No completed subjects yet.'}
        </p>
        <p className="student-portal-meta">
          {weak.length > 0 ? `Needs focus: ${weak.map((s) => `${s.name} (${s.total}/100)`).join(' and ')}.` : 'Focus areas appear once marks are finalized.'}
        </p>
      </section>
    </article>
  );
}

export default ProgressReportCard;
