/*
 * Journey subjects summary slide showing passed courses, cleared/active backlogs, and pending marks.
 * Course concept: Plain status copy, CountUp stats, staggered Reveal.
 */
import CountUp from '../CountUp.jsx';
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';

function JourneySubjectsSlide({ data, isActive, isPaused }) {
  let backlogSummary = 'Zero backlogs across your semesters.';
  if (data.activeBacklogs > 0) {
    backlogSummary = `${data.activeBacklogs} backlog(s) pending clearance.`;
  } else if (data.clearedBacklogs > 0) {
    backlogSummary = `${data.clearedBacklogs} backlog(s) cleared.`;
  }

  return (
    <div className="wrap-slide">
      <WrapDoodles variant={1} />

      <Reveal delay={0}>
        <span className="wrap-kicker">Subjects tally</span>
      </Reveal>

      <Reveal delay={120}>
        <div className="wrap-poster-box">
          <div className="wrap-hero-num">
            <CountUp target={data.passedCount} start={isActive} isPaused={isPaused} />
          </div>
          <p className="wrap-sub">subjects passed out of {data.totalSubjects}</p>
        </div>
      </Reveal>

      <Reveal delay={260}>
        <div className="wrap-poster-box">
          <p className="wrap-outro-val">{backlogSummary}</p>
          {data.pendingCount > 0 && (
            <p className="wrap-sub">{data.pendingCount} subject result(s) still pending.</p>
          )}
        </div>
      </Reveal>
    </div>
  );
}

export default JourneySubjectsSlide;
