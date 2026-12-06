/*
 * Journey peak and toughest semester comparison slide.
 * Course concept: Staggered Reveal, CountUp, poster metric cards.
 */
import CountUp from '../CountUp.jsx';
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';

function SemExtremesSlide({ data, isActive, isPaused }) {
  return (
    <div className="wrap-slide">
      <WrapDoodles variant={0} />

      <Reveal delay={0}>
        <span className="wrap-kicker">Highs and lows</span>
        <h2 className="wrap-headline">Semester peaks</h2>
      </Reveal>

      <Reveal delay={140}>
        <div className="wrap-poster-box">
          <span className="wrap-outro-label">Strongest semester</span>
          <div className="wrap-intro-identity" style={{ justifyContent: 'space-between' }}>
            <span className="wrap-headline">{data.best.label}</span>
            <span className="wrap-headline">
              <CountUp target={data.best.sgpa} decimals={2} start={isActive} isPaused={isPaused} />
            </span>
          </div>
        </div>
      </Reveal>

      <Reveal delay={280}>
        <div className="wrap-poster-box">
          <span className="wrap-outro-label">Toughest semester</span>
          <div className="wrap-intro-identity" style={{ justifyContent: 'space-between' }}>
            <span className="wrap-headline">{data.weakest.label}</span>
            <span className="wrap-headline">
              <CountUp target={data.weakest.sgpa} decimals={2} start={isActive} isPaused={isPaused} />
            </span>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

export default SemExtremesSlide;
