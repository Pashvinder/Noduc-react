/*
 * Hand-written SVG LineChart with optional dashed reference line and SR table fallback.
 * Course concept: Pure SVG geometry via viewBox, ARIA img role, theme tokens.
 */
import '../../styles/Charts.css';

function LineChart({
  data = [],
  ariaLabel = 'Line chart',
  minY = 0,
  maxY = 10,
  referenceValue = null,
  referenceLabel = '',
}) {
  if (!data || data.length === 0) return null;

  const width = 440;
  const height = 210;
  const pad = { top: 24, right: 24, bottom: 34, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const span = Math.max(1, maxY - minY);

  function toY(val) {
    const ratio = (Number(val) - minY) / span;
    return pad.top + plotH - Math.max(0, Math.min(1, ratio)) * plotH;
  }

  function toX(index) {
    if (data.length === 1) return pad.left + plotW / 2;
    return pad.left + (index / (data.length - 1)) * plotW;
  }

  const points = data.map((item, idx) => ({
    x: toX(idx),
    y: toY(item.value),
    label: item.label,
    value: item.value,
  }));
  const polyPoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const ticks = [minY, Number(((minY + maxY) / 2).toFixed(1)), maxY];
  const refY = referenceValue !== null && referenceValue !== undefined ? toY(referenceValue) : null;

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg" role="img" aria-label={ariaLabel}>
        {ticks.map((tick) => {
          const y = toY(tick);
          return (
            <g key={tick}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="var(--border)" strokeWidth="1" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" className="chart-axis-text">{tick}</text>
            </g>
          );
        })}

        {refY !== null && (
          <g>
            <line
              x1={pad.left} y1={refY} x2={width - pad.right} y2={refY}
              stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="6 4"
            />
            {referenceLabel && (
              <text x={width - pad.right} y={refY - 6} textAnchor="end" className="chart-axis-text">
                {referenceLabel}
              </text>
            )}
          </g>
        )}

        <polyline fill="none" stroke="var(--primary)" strokeWidth="2.5" points={polyPoints} />

        {points.map((pt) => (
          <g key={pt.label}>
            <circle cx={pt.x} cy={pt.y} r="4.5" fill="var(--primary)" stroke="var(--surface)" strokeWidth="1.5" />
            <text x={pt.x} y={pt.y - 10} textAnchor="middle" className="chart-value-text">{pt.value}</text>
            <text x={pt.x} y={height - 10} textAnchor="middle" className="chart-axis-text">{pt.label}</text>
          </g>
        ))}
      </svg>

      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <thead><tr><th scope="col">Item</th><th scope="col">Value</th></tr></thead>
        <tbody>
          {data.map((d) => <tr key={d.label}><td>{d.label}</td><td>{d.value}</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}

export default LineChart;
