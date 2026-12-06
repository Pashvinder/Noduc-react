/*
 * Admin Dashboard card listing students with low attendance (<75%) or F backlogs.
 * Course concept: Derived risk filtering, explicit reason labels, Link navigation.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { ATTENDANCE_MIN } from '../../utils/gradeScale.js';
import { getSubjectResult } from '../../utils/semesterStats.js';
import Avatar from '../Avatar.jsx';
import EmptyState from '../EmptyState.jsx';

function findStudentRisks(student, allRecords) {
  const sems = allRecords.filter((r) => String(r.student_id) === String(student.id));
  const reasons = [];
  for (let i = 0; i < sems.length; i += 1) {
    const subs = Array.isArray(sems[i].subjects) ? sems[i].subjects : [];
    for (let j = 0; j < subs.length; j += 1) {
      const sub = subs[j];
      const att = Number(sub.attendance);
      if (!Number.isNaN(att) && att < ATTENDANCE_MIN) {
        reasons.push(`Low attendance (${att}% in ${sub.name})`);
      }
      if (getSubjectResult(sub).grade === 'F') {
        reasons.push(`Backlog (F in ${sub.name})`);
      }
    }
  }
  return reasons;
}

function AtRiskCard({ students = [], records = [] }) {
  const atRisk = useMemo(() => {
    const list = [];
    for (let i = 0; i < students.length; i += 1) {
      const reasons = findStudentRisks(students[i], records);
      if (reasons.length > 0) {
        list.push({ student: students[i], reasons });
      }
    }
    return list;
  }, [students, records]);

  return (
    <section className="card dashboard-panel">
      <div className="panel-header">
        <h2>At risk</h2>
        <span className="dashboard-muted tabular-nums">{atRisk.length} flagged</span>
      </div>
      {atRisk.length === 0 ? (
        <EmptyState title="No students at risk" description="All students meet attendance and pass criteria." />
      ) : (
        <ul className="recent-list">
          {atRisk.map(({ student, reasons }) => (
            <li key={student.id} className="recent-item">
              <div className="recent-left">
                <Avatar src={student.photo} name={student.name} size={36} />
                <div className="recent-info">
                  <Link to={`/students/${student.id}`} className="recent-name">{student.name}</Link>
                  <span className="recent-meta">{reasons.join(' · ')}</span>
                </div>
              </div>
              <span className="recent-cgpa" aria-label="At risk">
                <AlertTriangle size={16} aria-hidden="true" />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default AtRiskCard;
