/*
 * Skills and builds slide showcasing top 3 skill bars alongside project and internship counts.
 * Course concept: Shared semester/journey slide reuse, animated bars, CountUp counts.
 */
import CountUp from '../CountUp.jsx';
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';
import '../../../styles/wrapMetrics.css';

function SkillsBuildsSlide({ data, isActive, isPaused }) {
  const topSkills = Array.isArray(data.topSkills) ? data.topSkills : [];

  return (
    <div className="wrap-slide">
      <WrapDoodles variant={1} />

      <Reveal delay={0}>
        <span className="wrap-kicker">{data.isJourney ? 'Skills and growth' : 'Skills and builds'}</span>
        <h2 className="wrap-headline">{data.skillsCount} skills tracked</h2>
      </Reveal>

      {topSkills.length > 0 && (
        <div className="wrap-bars-list">
          {topSkills.map((sk, idx) => {
            const level = Math.max(0, Math.min(100, Number(sk.level) || 0));
            return (
              <div key={sk.name} className="wrap-bar-row">
                <div className="wrap-bar-head">
                  <span className="wrap-truncate" title={sk.name}>{sk.name}</span>
                  <span className="tabular-nums">{level}%</span>
                </div>
                <div className="wrap-bar-track">
                  <div
                    className="wrap-bar-fill"
                    style={{ width: `${level}%`, animationDelay: `${idx * 120}ms` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Reveal delay={300}>
        <div className="wrap-stat-pair">
          <div className="wrap-poster-box">
            <div className="wrap-headline">
              <CountUp target={data.projects} start={isActive} isPaused={isPaused} />
            </div>
            <p className="wrap-sub">projects</p>
          </div>
          <div className="wrap-poster-box">
            <div className="wrap-headline">
              <CountUp target={data.internships} start={isActive} isPaused={isPaused} />
            </div>
            <p className="wrap-sub">internships</p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

export default SkillsBuildsSlide;
