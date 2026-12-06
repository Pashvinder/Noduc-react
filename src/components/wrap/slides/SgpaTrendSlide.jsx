/*
 * Journey SGPA trend slide drawing an animated SVG polyline and counting up final CGPA.
 * Course concept: Pure SVG geometry, stroke-dasharray/stroke-dashoffset draw animation.
 */
import CountUp from '../CountUp.jsx';
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';
import '../../../styles/wrapMetrics.css';

function SgpaTrendSlide({ data, isActive, isPaused }) {
  const pts = Array.isArray(data.points) ? data.points : [];
  const width = 340;
  const height = 165;
  const padX = 28;
  const padTop = 26;
  const padBottom = 28;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const coords = pts.map((item, idx) => {
    const x = pts.length === 1 ? width / 2 : padX + (idx / (pts.length - 1)) * plotW;
    const clamped = Math.max(0, Math.min(10, Number(item.sgpa) || 0));
    const y = padTop + plotH - (clamped / 10) * plotH;
    return { x, y, label: item.label, sgpa: clamped };
  });

  let totalLen = 0;
  for (let i = 1; i < coords.length; i += 1) {
    const dx = coords[i].x - coords[i - 1].x;
    const dy = coords[i].y - coords[i - 1].y;
    totalLen += Math.hypot(dx, dy);
  }
  const polyPoints = coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="wrap-slide">
      <WrapDoodles variant={2} />

      <Reveal delay={0}>
        <span className="wrap-kicker">SGPA across semesters</span>
      </Reveal>

      <Reveal delay={120}>
        <svg viewBox={`0 0 ${width} ${height}`} className="wrap-trend-svg" role="img" aria-label="SGPA trend">
          {coords.length >= 2 && (
            <polyline
              points={polyPoints}
              className="wrap-trend-path"
              style={{ '--line-len': Math.ceil(totalLen + 8) }}
            />
          )}
          {coords.map((pt) => (
            <g key={pt.label}>
              <circle cx={pt.x} cy={pt.y} r="5.5" fill="currentColor" />
              <text x={pt.x} y={pt.y - 11} textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="700">
                {pt.sgpa.toFixed(2)}
              </text>
              <text x={pt.x} y={height - 6} textAnchor="middle" fill="currentColor" fontSize="11" opacity="0.85">
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </Reveal>

      <Reveal delay={280}>
        <div className="wrap-poster-box">
          <span className="wrap-outro-label">Overall CGPA</span>
          <div className="wrap-hero-num">
            <CountUp target={data.cgpa} decimals={2} delayMs={450} start={isActive} isPaused={isPaused} />
          </div>
        </div>
      </Reveal>
    </div>
  );
}

export default SgpaTrendSlide;
