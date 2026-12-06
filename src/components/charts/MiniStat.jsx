/*
 * Compact KPI tile component displaying value, icon, subtext, and signed delta.
 * Course concept: Reusable presentational component, props, non-color-only deltas.
 */
import { ArrowUp, ArrowDown } from 'lucide-react';
import '../../styles/Charts.css';

function MiniStat({ label, value, sub = '', delta = null, tone = 'default', icon: Icon = null }) {
  let cardClass = 'mini-stat';
  if (tone === 'danger') cardClass = 'mini-stat mini-stat-danger';
  else if (tone === 'success') cardClass = 'mini-stat mini-stat-success';

  const hasDelta = delta !== null && delta !== undefined && !Number.isNaN(Number(delta));
  const numDelta = Number(delta);

  return (
    <article className={cardClass}>
      <div className="mini-stat-top">
        <span className="mini-stat-label">{label}</span>
        {Icon && <Icon size={16} className="mini-stat-icon" aria-hidden="true" />}
      </div>
      <strong className="mini-stat-value tabular-nums">{value}</strong>
      {(sub || hasDelta) && (
        <span className="mini-stat-sub tabular-nums">
          {hasDelta && (
            <span className={numDelta >= 0 ? 'mini-stat-up' : 'mini-stat-down'}>
              {numDelta >= 0 ? <ArrowUp size={12} aria-hidden="true" /> : <ArrowDown size={12} aria-hidden="true" />}
              {numDelta >= 0 ? `+${numDelta}` : String(numDelta)}
            </span>
          )}
          {sub && <span>{sub}</span>}
        </span>
      )}
    </article>
  );
}

export default MiniStat;
