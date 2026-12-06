/*
 * Branch breakdown summary card showing student counts per department.
 * Course concept: Derived list rendering, CSS progress bars.
 */
import '../styles/BranchBreakdown.css';

function BranchBreakdown({ items }) {
  return (
    <section className="card dashboard-panel">
      <div className="panel-header">
        <h2>Branch Breakdown</h2>
      </div>
      {items.length === 0 ? (
        <p className="dashboard-muted">No branch data available.</p>
      ) : (
        <ul className="branch-list">
          {items.map((item) => (
            <li key={item.branch} className="branch-row">
              <div className="branch-label-row">
                <span className="branch-name">{item.branch}</span>
                <span className="branch-count tabular-nums">
                  {item.count} ({item.pct}%)
                </span>
              </div>
              <div className="branch-bar-track" aria-hidden="true">
                <div className="branch-bar-fill" style={{ width: `${item.pct}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default BranchBreakdown;
