/*
 * Top subject slide displaying highest scoring course, animated marks, and grade stamp.
 * Course concept: CSS stamp keyframe animation, ellipsis truncation with title attribute.
 */
import CountUp from '../CountUp.jsx';
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';

function TopSubjectSlide({ data, isActive, isPaused }) {
  return (
    <div className="wrap-slide">
      <WrapDoodles variant={0} />

      <Reveal delay={0}>
        <span className="wrap-kicker">Top subject</span>
      </Reveal>

      <Reveal delay={120}>
        <h2 className="wrap-headline wrap-truncate" title={data.name}>
          {data.name}
        </h2>
      </Reveal>

      <Reveal delay={240}>
        <div className="wrap-intro-identity">
          <div className="wrap-hero-num">
            <CountUp target={data.total} start={isActive} isPaused={isPaused} />
          </div>
          <span className="wrap-stamp wrap-stamp-box" aria-label={`Grade ${data.grade}`}>
            {data.grade}
          </span>
        </div>
      </Reveal>

      <Reveal delay={360}>
        <p className="wrap-hand">{data.line}</p>
      </Reveal>
    </div>
  );
}

export default TopSubjectSlide;
