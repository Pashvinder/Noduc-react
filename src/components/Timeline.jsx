/*
 * Chronological journey timeline component for student milestones.
 * Course concept: Rendering lists, conditional empty state.
 */
import EmptyState from './EmptyState.jsx';
import '../styles/Timeline.css';

function Timeline({ entries = [] }) {
  if (!entries || entries.length === 0) {
    return (
      <EmptyState
        title="No timeline entries yet"
        description="Milestones and achievements will appear here."
      />
    );
  }

  return (
    <ol className="timeline-list">
      {entries.map((entry, idx) => (
        <li key={`${entry.date}-${idx}`} className="timeline-item">
          <span className="timeline-date">{entry.date}</span>
          <h3 className="timeline-title">{entry.title}</h3>
          {entry.description && (
            <p className="timeline-description">{entry.description}</p>
          )}
        </li>
      ))}
    </ol>
  );
}

export default Timeline;
