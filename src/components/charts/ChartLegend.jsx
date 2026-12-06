/*
 * Shared legend and screen-reader accessible table fallback for SVG charts.
 * Course concept: Accessibility (sr-only tables), reusable chart helper.
 */
export function ChartLegend({ series = null, markerLabel = '' }) {
  if (!series && !markerLabel) return null;
  return (
    <div className="chart-legend">
      {series && series.map((s) => (
        <span key={s.key} className="chart-legend-item">
          <span className="chart-legend-swatch" style={{ backgroundColor: s.color || 'var(--primary)' }} />
          <span>{s.label}</span>
        </span>
      ))}
      {markerLabel && (
        <span className="chart-legend-item">
          <span className="chart-legend-swatch" style={{ backgroundColor: 'var(--accent)' }} />
          <span>{markerLabel}</span>
        </span>
      )}
    </div>
  );
}

export function ChartSrTable({ ariaLabel, data, series = null }) {
  return (
    <table className="sr-only">
      <caption>{ariaLabel}</caption>
      <thead><tr><th scope="col">Category</th><th scope="col">Value</th></tr></thead>
      <tbody>
        {data.map((d) => (
          <tr key={d.label}>
            <td>{d.label}</td>
            <td>{series ? series.map((s) => `${s.label}: ${d.values?.[s.key] ?? 0}`).join(', ') : d.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
