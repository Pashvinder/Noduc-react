/*
 * Journey semesters overview slide counting total semesters completed and credits earned.
 * Course concept: CountUp animation, staggered Reveal, single-semester friendly message.
 */
import CountUp from '../CountUp.jsx';
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';

function JourneySemestersSlide({ data, isActive, isPaused }) {
  return (
    <div className="wrap-slide">
      <WrapDoodles variant={1} />

      <Reveal delay={0}>
        <span className="wrap-kicker">Your semesters</span>
      </Reveal>

      <div className="wrap-stat-pair">
        <Reveal delay={120}>
          <div className="wrap-poster-box">
            <div className="wrap-hero-num">
              <CountUp target={data.semCount} start={isActive} isPaused={isPaused} />
            </div>
            <p className="wrap-sub">{data.semCount === 1 ? 'semester' : 'semesters'}</p>
          </div>
        </Reveal>

        <Reveal delay={240}>
          <div className="wrap-poster-box">
            <div className="wrap-hero-num">
              <CountUp target={data.totalCredits} start={isActive} isPaused={isPaused} />
            </div>
            <p className="wrap-sub">total credits</p>
          </div>
        </Reveal>
      </div>

      <Reveal delay={340}>
        <p className="wrap-hand">{data.note}</p>
      </Reveal>
    </div>
  );
}

export default JourneySemestersSlide;
