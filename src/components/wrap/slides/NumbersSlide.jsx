/*
 * Numbers slide counting up total subjects and credits for the semester.
 * Course concept: CountUp animation, staggered Reveal, tabular numerals.
 */
import CountUp from '../CountUp.jsx';
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';

function NumbersSlide({ data, isActive, isPaused }) {
  return (
    <div className="wrap-slide">
      <WrapDoodles variant={1} />

      <Reveal delay={0}>
        <span className="wrap-kicker">By the numbers</span>
      </Reveal>

      <div className="wrap-stat-pair">
        <Reveal delay={120}>
          <div className="wrap-poster-box">
            <div className="wrap-hero-num">
              <CountUp target={data.subjectCount} start={isActive} isPaused={isPaused} />
            </div>
            <p className="wrap-sub">subjects</p>
          </div>
        </Reveal>

        <Reveal delay={260}>
          <div className="wrap-poster-box">
            <div className="wrap-hero-num">
              <CountUp target={data.credits} start={isActive} isPaused={isPaused} />
            </div>
            <p className="wrap-sub">credits</p>
          </div>
        </Reveal>
      </div>

      <Reveal delay={360}>
        <p className="wrap-headline">{data.line}</p>
      </Reveal>
    </div>
  );
}

export default NumbersSlide;
