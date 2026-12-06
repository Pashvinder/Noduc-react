/*
 * Room to grow slide highlighting weakest subject and concrete marks needed for next grade.
 * Course concept: Neutral academic framing, CountUp, ellipsis truncation with title.
 */
import CountUp from '../CountUp.jsx';
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';

function RoomToGrowSlide({ data, isActive, isPaused }) {
  const targetLabel = data.nextGrade === '100'
    ? `${data.neededMarks} marks from 100.`
    : `${data.neededMarks} more marks for ${data.nextGrade}.`;

  return (
    <div className="wrap-slide">
      <WrapDoodles variant={1} />

      <Reveal delay={0}>
        <span className="wrap-kicker">Room to grow</span>
      </Reveal>

      <Reveal delay={120}>
        <h2 className="wrap-headline wrap-truncate" title={data.name}>
          {data.name}
        </h2>
      </Reveal>

      <Reveal delay={240}>
        <div className="wrap-poster-box">
          <div className="wrap-hero-num">
            <CountUp target={data.total} start={isActive} isPaused={isPaused} suffix="/100" />
          </div>
          <p className="wrap-sub">Current grade: {data.grade}</p>
        </div>
      </Reveal>

      <Reveal delay={360}>
        <p className="wrap-hand">{data.line} {targetLabel}</p>
      </Reveal>
    </div>
  );
}

export default RoomToGrowSlide;
