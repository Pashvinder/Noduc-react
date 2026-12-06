/*
 * Class standing slide displaying anonymous percentile band and cohort average SGPA.
 * Course concept: Privacy-preserving aggregate presentation, never names other students.
 */
import CountUp from '../CountUp.jsx';
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';

function ClassStandingSlide({ data, isActive, isPaused }) {
  return (
    <div className="wrap-slide">
      <WrapDoodles variant={2} />

      <Reveal delay={0}>
        <span className="wrap-kicker">Class standing</span>
      </Reveal>

      <Reveal delay={120}>
        <h2 className="wrap-hero-num">{data.band}</h2>
      </Reveal>

      <Reveal delay={240}>
        <div className="wrap-stat-pair">
          <div className="wrap-poster-box">
            <span className="wrap-outro-label">Your SGPA</span>
            <p className="wrap-headline">
              <CountUp target={data.ownSgpa} decimals={2} start={isActive} isPaused={isPaused} />
            </p>
          </div>
          <div className="wrap-poster-box">
            <span className="wrap-outro-label">Class avg</span>
            <p className="wrap-headline">
              <CountUp target={data.classAvgSgpa} decimals={2} start={isActive} isPaused={isPaused} />
            </p>
          </div>
        </div>
      </Reveal>

      <Reveal delay={340}>
        <p className="wrap-sub">Anonymous standing across {data.studentCount} students.</p>
      </Reveal>
    </div>
  );
}

export default ClassStandingSlide;
