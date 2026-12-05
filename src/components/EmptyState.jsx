/*
 * Empty state placeholder shown when a list or search returns zero items.
 * Course concept: Conditional rendering, reusable UI.
 */
import { Inbox } from 'lucide-react';
import '../styles/EmptyState.css';

function EmptyState({ title = 'No data found', description = '' }) {
  return (
    <div className="empty-state">
      <Inbox size={32} className="empty-state-icon" />
      <h3 className="empty-state-title">{title}</h3>
      {description && <p className="empty-state-description">{description}</p>}
    </div>
  );
}

export default EmptyState;
