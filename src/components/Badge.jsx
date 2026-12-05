/*
 * Badge pill component for displaying computed student achievements.
 * Course concept: Props, CSS variant classes.
 */
import '../styles/Badge.css';

function Badge({ label, tone = 'primary' }) {
  return <span className={`badge-pill badge-${tone}`}>{label}</span>;
}

export default Badge;
