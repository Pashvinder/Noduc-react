/*
 * Reusable Student Overview dashboard panel displaying KPIs, charts, standing, and goal planner.
 * Course concept: Component composition, SVG chart props, role-reusable read-only view.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Award, TrendingUp, BookOpen, Percent, AlertCircle, Zap } from 'lucide-react';
import {
  calculateSgpa,
  calculateCgpa,
  countBacklogs,
  totalCredits,
  averageAttendance,
  compareWithPrevious,
} from '../../utils/semesterStats.js';
import { bestAndWeakSubjects, getGradeDistribution, getAlerts } from '../../utils/semesterAlerts.js';
import { calculateScore } from '../../utils/score.js';
import MiniStat from '../charts/MiniStat.jsx';
import LineChart from '../charts/LineChart.jsx';
import BarChart from '../charts/BarChart.jsx';
import SkillBar from '../SkillBar.jsx';
import Timeline from '../Timeline.jsx';
import EmptyState from '../EmptyState.jsx';
import { AlertsStrip } from './AlertsStrip.jsx';
import { GoalPlannerCard, ClassStandingCard } from './GoalPlannerCard.jsx';
import WrapBannerCard from './WrapBannerCard.jsx';
import '../../styles/StudentPortalExtra.css';

function StudentOverviewPanel({ student, records = [], classStats = null, isSelf = false }) {
  const sorted = useMemo(
    () => [...records].sort((a, b) => Number(a.semester) - Number(b.semester)),
    [records]
  );

  const alerts = useMemo(() => getAlerts(sorted), [sorted]);
  const allSubjects = useMemo(() => sorted.flatMap((r) => r.subjects || []), [sorted]);
  const { best, weak } = useMemo(() => bestAndWeakSubjects(allSubjects), [allSubjects]);
  const gradeDist = useMemo(() => getGradeDistribution(sorted), [sorted]);

  const sgpaSeries = sorted
    .map((r) => ({ label: `Sem ${r.semester}`, value: r.sgpa ?? calculateSgpa(r.subjects) }))
    .filter((d) => d.value !== null && d.value !== undefined);

  const creditsSeries = sorted.map((r) => ({
    label: `Sem ${r.semester}`,
    value: totalCredits([r]),
  }));

  const cgpa = sorted.length > 0 ? calculateCgpa(sorted) : Number(student.cgpa) || 0;
  const latestRec = sorted[sorted.length - 1] || null;
  const latestSgpa = latestRec ? (latestRec.sgpa ?? calculateSgpa(latestRec.subjects)) : null;
  const sgpaDelta = latestRec ? compareWithPrevious(sorted, latestRec.semester) : null;
  const backlogs = countBacklogs(sorted);
  const creditsEarned = totalCredits(sorted);
  const avgAtt = averageAttendance(sorted);
  const nodusScore = calculateScore({ ...student, cgpa });
  const latestHasPending = Boolean(latestRec && alerts.some((a) => a.id === `pending-${latestRec.semester}`));

  return (
    <div className="portal-panel">
      <AlertsStrip alerts={alerts} />

      {latestRec && (
        <WrapBannerCard
          studentId={student.id}
          latestSem={latestRec.semester}
          hasPending={latestHasPending}
          isSelf={isSelf}
        />
      )}

      <div className="portal-kpi-grid">
        <MiniStat label="CGPA" value={cgpa.toFixed(2)} sub="Scale of 10" icon={Award} tone="success" />
        <MiniStat label="Latest SGPA" value={latestSgpa !== null ? latestSgpa : 'Pending'} delta={sgpaDelta} icon={TrendingUp} />
        <MiniStat label="Credits" value={creditsEarned} sub="Earned" icon={BookOpen} />
        <MiniStat label="Attendance" value={`${avgAtt}%`} sub="Overall avg" icon={Percent} tone={avgAtt > 0 && avgAtt < 75 ? 'danger' : 'default'} />
        <MiniStat label="Backlogs" value={backlogs} sub="F grades" icon={AlertCircle} tone={backlogs > 0 ? 'danger' : 'default'} />
        <MiniStat label="Nodus score" value={`${nodusScore}/10`} sub="Profile metric" icon={Zap} />
      </div>

      {sorted.length === 0 ? (
        <EmptyState title="No semester records" description="Semester marks will appear here once added." />
      ) : (
        <>
          <div className="portal-two-col">
            <section className="card portal-panel">
              <h2>SGPA trend</h2>
              <LineChart data={sgpaSeries} ariaLabel="SGPA trend across semesters" referenceValue={cgpa} referenceLabel={`CGPA ${cgpa.toFixed(2)}`} />
            </section>
            <section className="card portal-panel">
              <h2>Credits per semester</h2>
              <BarChart data={creditsSeries} ariaLabel="Credits earned per semester" maxY={30} />
            </section>
          </div>

          <div className="portal-two-col">
            <section className="card portal-panel">
              <h2>Grade distribution</h2>
              <BarChart data={gradeDist} ariaLabel="Grade distribution across subjects" />
            </section>
            <section className="card portal-panel">
              <h2>Best and weakest subjects</h2>
              <ul className="subject-rank-list">
                {best.map((s) => (
                  <li key={`best-${s.code}-${s.total}`} className="subject-rank-item">
                    <span>Best: {s.name}</span>
                    <strong className="tabular-nums">{s.total}/100 ({s.grade})</strong>
                  </li>
                ))}
                {weak.map((s) => (
                  <li key={`weak-${s.code}-${s.total}`} className="subject-rank-item">
                    <span>Focus: {s.name}</span>
                    <strong className="tabular-nums">{s.total}/100 ({s.grade})</strong>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="portal-two-col">
            <ClassStandingCard classStats={classStats} ownSgpa={latestSgpa} />
            <GoalPlannerCard records={sorted} currentSemester={student.semester} />
          </div>
        </>
      )}

      <div className="portal-two-col">
        <section className="card portal-panel">
          <div className="panel-header">
            <h2>Skills</h2>
            {isSelf && <Link to="/me/profile" className="panel-link">Edit in Profile</Link>}
          </div>
          {!student.skills || student.skills.length === 0 ? (
            <EmptyState title="No skills yet" description="Update your skills in Profile." />
          ) : (
            student.skills.map((sk) => <SkillBar key={sk.name} name={sk.name} level={sk.level} />)
          )}
        </section>
        <section className="card portal-panel">
          <h2>Timeline</h2>
          <Timeline entries={student.timeline} />
        </section>
      </div>
    </div>
  );
}

export default StudentOverviewPanel;
