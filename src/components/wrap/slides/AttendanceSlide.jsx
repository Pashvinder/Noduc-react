/*
 * Attendance slide showing overall percentage count-up, 75% threshold line, best subject, and alerts.
 * Course concept: Accessible threshold markers, conditional warnings, CountUp integration.
 */
import CountUp from '../CountUp.jsx';
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';
import '../../../styles/wrapMetrics.css';

function AttendanceSlide({ data, isActive, isPaused }) {
  const clamped = Math.max(0, Math.min(100, Number(data.overall) || 0));

  return (
    <div className="wrap-slide">
      <WrapDoodles variant={2} />

      <Reveal delay={0}>
        <span className="wrap-kicker">Attendance</span>
      </Reveal>

      <Reveal delay={120}>
        <div className="wrap-hero-num">
          <CountUp target={clamped} decimals={1} start={isActive} isPaused={isPaused} suffix="%" />
        </div>
      </Reveal>

      <Reveal delay={220}>
        <div className="wrap-att-track-wrap">
          <div
            className="wrap-att-marker"
            style={{ left: `${data.minRequired || 75}%` }}
            aria-hidden="true"
          >
            <span className="wrap-att-marker-label">{data.minRequired || 75}% min</span>
          </div>
          <div
            className="wrap-bar-track"
            role="progressbar"
            aria-valuenow={clamped}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall attendance percentage"
          >
            <div className="wrap-bar-fill" style={{ width: `${clamped}%` }} />
          </div>
        </div>
      </Reveal>

      {data.bestSubject && (
        <Reveal delay={320}>
          <div className="wrap-poster-box">
            <span className="wrap-outro-label">Best attendance</span>
            <p className="wrap-outro-val wrap-truncate" title={data.bestSubject.name}>
              {data.bestSubject.name} ({data.bestSubject.attendance}%)
            </p>
          </div>
        </Reveal>
      )}

      {data.lowSubjects && data.lowSubjects.length > 0 && (
        <Reveal delay={400}>
          <p className="wrap-sub">
            Warning: Below {data.minRequired || 75}% in{' '}
            {data.lowSubjects.map((s) => `${s.name} (${s.attendance}%)`).join(', ')}.
          </p>
        </Reveal>
      )}
    </div>
  );
}

export default AttendanceSlide;
