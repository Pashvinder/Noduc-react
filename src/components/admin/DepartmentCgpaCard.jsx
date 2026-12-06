/*
 * Admin Dashboard card showing average CGPA per department using SVG BarChart.
 * Course concept: Grouping with useMemo, SVG BarChart reuse.
 */
import { useMemo } from 'react';
import BarChart from '../charts/BarChart.jsx';

function DepartmentCgpaCard({ students = [] }) {
  const data = useMemo(() => {
    const groups = {};
    for (let i = 0; i < students.length; i += 1) {
      const branch = students[i].branch || 'Other';
      if (!groups[branch]) groups[branch] = { sum: 0, count: 0 };
      groups[branch].sum += Number(students[i].cgpa) || 0;
      groups[branch].count += 1;
    }
    return Object.entries(groups).map(([label, info]) => ({
      label,
      value: Number((info.sum / info.count).toFixed(2)),
    }));
  }, [students]);

  return (
    <section className="card dashboard-panel">
      <div className="panel-header">
        <h2>Average CGPA by department</h2>
      </div>
      {data.length === 0 ? (
        <p className="dashboard-muted">No department data available.</p>
      ) : (
        <BarChart data={data} maxY={10} ariaLabel="Average CGPA per department" />
      )}
    </section>
  );
}

export default DepartmentCgpaCard;
