/*
 * Intro slide with student identity, preview badge if pending, and Start audio/timer gate.
 * Course concept: Browser autoplay gesture gate, Avatar reuse, staggered Reveal.
 */
import { Play } from 'lucide-react';
import Avatar from '../../Avatar.jsx';
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';
import '../../../styles/wrapSlides.css';

function IntroSlide({ data, isStarted = false, onStart }) {
  function handleStartClick(event) {
    event.stopPropagation();
    if (onStart) onStart();
  }

  return (
    <div className="wrap-slide wrap-slide-intro">
      <WrapDoodles variant={0} />

      <Reveal delay={0}>
        <div className="wrap-outro-actions">
          <span className="wrap-kicker">{data.label}</span>
          {data.isPreview && <span className="wrap-pill">Preview</span>}
        </div>
      </Reveal>

      <div>
        <Reveal delay={100}>
          <div className="wrap-intro-identity">
            <Avatar src={data.photo} name={data.fullName} size={64} />
            <div>
              <p className="wrap-hand">{data.firstName}</p>
              <h1 className="wrap-hero-num">{data.heading}</h1>
            </div>
          </div>
        </Reveal>
        {data.isPreview && (
          <Reveal delay={200}>
            <p className="wrap-sub">Some external marks are still pending.</p>
          </Reveal>
        )}
      </div>

      <Reveal delay={250}>
        <div>
          <p className="wrap-hand">tap to start</p>
          {!isStarted && (
            <button
              type="button"
              className="wrap-start-btn"
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              onClick={handleStartClick}
            >
              <Play size={18} aria-hidden="true" />
              <span>Start</span>
            </button>
          )}
        </div>
      </Reveal>
    </div>
  );
}

export default IntroSlide;
