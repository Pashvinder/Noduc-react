/*
 * Hand-written SVG BarChart supporting grouped bars, reference lines, and markers.
 * Course concept: SVG patterns for accessibility, viewBox scaling, SR data table.
 */
import { useId } from 'react';
import { ChartLegend, ChartSrTable } from './ChartLegend.jsx';
import '../../styles/Charts.css';

function resolveMaxY(data, series, maxY) {
  if (maxY) return maxY;
  let peak = 1;
  for (let i = 0; i < data.length; i += 1) {
    if (series) {
      series.forEach((s) => { peak = Math.max(peak, Number(data[i].values?.[s.key]) || 0); });
    } else {
      peak = Math.max(peak, Number(data[i].value) || 0, Number(data[i].marker) || 0);
    }
  }
  return peak <= 10 ? 10 : Math.ceil(peak / 10) * 10;
}

function BarChart({ data = [], ariaLabel = 'Bar chart', maxY = null, series = null, referenceLine = null, markerLabel = '' }) {
  const patternId = useId();
  if (!data || data.length === 0) return null;

  const width = 460;
  const height = 225;
  const pad = { top: 26, right: 20, bottom: 42, left: 38 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const computedMax = resolveMaxY(data, series, maxY);
  const toY = (val) => pad.top + plotH - Math.max(0, Math.min(1, Number(val) / computedMax)) * plotH;
  const groupW = plotW / data.length;
  const ticks = [0, Math.round(computedMax / 2), computedMax];

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg" role="img" aria-label={ariaLabel}>
        <defs>
          <pattern id={patternId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="var(--accent)" />
            <line x1="0" y1="0" x2="0" y2="6" stroke="var(--surface)" strokeWidth="2" />
          </pattern>
        </defs>

        {ticks.map((tick) => {
          const y = toY(tick);
          return (
            <g key={tick}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="var(--border)" strokeWidth="1" />
              <text x={pad.left - 6} y={y + 4} textAnchor="end" className="chart-axis-text">{tick}</text>
            </g>
          );
        })}

        {data.map((item, idx) => {
          const cx = pad.left + idx * groupW + groupW / 2;
          if (series && series.length > 0) {
            const subW = Math.min(26, (groupW * 0.72) / series.length);
            const totalW = subW * series.length + 4 * (series.length - 1);
            return (
              <g key={item.label}>
                {series.map((s, sIdx) => {
                  const val = Number(item.values?.[s.key]) || 0;
                  const bx = cx - totalW / 2 + sIdx * (subW + 4);
                  const by = toY(val);
                  const bh = pad.top + plotH - by;
                  const fill = s.hatched ? `url(#${patternId})` : (s.color || 'var(--primary)');
                  return (
                    <g key={s.key}>
                      <rect x={bx} y={by} width={subW} height={Math.max(1, bh)} rx="3" fill={fill} />
                      <text x={bx + subW / 2} y={by - 4} textAnchor="middle" className="chart-axis-text">{val}</text>
                    </g>
                  );
                })}
                <text x={cx} y={height - 14} textAnchor="middle" className="chart-axis-text">{item.label}</text>
              </g>
            );
          }

          const val = Number(item.value) || 0;
          const bw = Math.min(36, groupW * 0.56);
          const by = toY(val);
          const bh = pad.top + plotH - by;
          const fillColor = item.warning ? 'var(--danger)' : 'var(--primary)';
          const markerY = item.marker !== undefined && item.marker !== null ? toY(item.marker) : null;
          return (
            <g key={item.label}>
              <rect x={cx - bw / 2} y={by} width={bw} height={Math.max(1, bh)} rx="4" fill={fillColor} />
              <text x={cx} y={by - 6} textAnchor="middle" className={item.warning ? 'chart-warn-text' : 'chart-value-text'}>
                {item.warning ? `${val}!` : val}
              </text>
              {markerY !== null && (
                <line x1={cx - bw / 2 - 4} y1={markerY} x2={cx + bw / 2 + 4} y2={markerY} stroke="var(--accent)" strokeWidth="2.5" />
              )}
              <text x={cx} y={height - 14} textAnchor="middle" className="chart-axis-text">{item.label}</text>
            </g>
          );
        })}

        {referenceLine && (
          <g>
            <line
              x1={pad.left} y1={toY(referenceLine.value)} x2={width - pad.right} y2={toY(referenceLine.value)}
              stroke="var(--danger)" strokeWidth="1.5" strokeDasharray="5 4"
            />
            <text x={width - pad.right} y={toY(referenceLine.value) - 5} textAnchor="end" className="chart-warn-text">
              {referenceLine.label}
            </text>
          </g>
        )}
      </svg>

      <ChartLegend series={series} markerLabel={markerLabel} />
      <ChartSrTable ariaLabel={ariaLabel} data={data} series={series} />
    </div>
  );
}

export default BarChart;
