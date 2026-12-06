/*
 * Story viewport managing tap zones, hold pause, HUD controls, and ARIA live announcements.
 * Course concept: Custom hook composition, accessible region, CSS beat pulse token.
 */
import { useRef, useCallback } from 'react';
import useStory from '../../hooks/useStory.js';
import useHold from '../../hooks/useHold.js';
import useReducedMotion from '../../hooks/useReducedMotion.js';
import useStageEvents from '../../hooks/useStageEvents.js';
import { AUDIO_BPM } from '../../utils/wrapConfig.js';
import WrapProgress from './WrapProgress.jsx';
import WrapControls from './WrapControls.jsx';
import '../../styles/wrap.css';
import '../../styles/wrapSlides.css';

function WrapStage({ slides = [], renderSlide, onExit, audio = {} }) {
  const frameRef = useRef(null);
  const systemReduced = useReducedMotion();
  const story = useStory(slides.length);

  const {
    startMusic = () => {},
    stopMusic = () => {},
    toggleMute = () => {},
    setTabHidden = () => {},
    isMuted = false,
  } = audio;

  const currentSlide = slides[story.index] || null;
  const isLastSlide = story.index >= slides.length - 1;

  const handleStart = useCallback(() => {
    startMusic();
    story.start();
  }, [startMusic, story]);

  const handleExit = useCallback(() => {
    stopMusic();
    if (onExit) onExit();
  }, [stopMusic, onExit]);

  const handleSkipToEnd = useCallback(() => {
    if (!story.isStarted) startMusic();
    story.start();
    story.goTo(slides.length - 1);
  }, [story, slides.length, startMusic]);

  const handleAdvance = useCallback(() => {
    if (!story.isStarted || isLastSlide || systemReduced) return;
    story.next();
  }, [story, isLastSlide, systemReduced]);

  const holdHandlers = useHold({
    frameRef,
    onPrev: story.prev,
    onNext: story.next,
    onHoldStart: story.pause,
    onHoldEnd: story.resume,
    disabled: !story.isStarted,
  });

  useStageEvents({ story, isLastSlide, onExit: handleExit, onToggleMute: toggleMute, setTabHidden });

  if (!currentSlide) return null;

  const beatSeconds = `${(60 / (AUDIO_BPM || 100)).toFixed(3)}s`;
  const frameClasses = [
    'wrap-frame',
    story.isPaused ? 'wrap-paused' : '',
    isMuted || !story.isStarted ? 'wrap-muted' : '',
    systemReduced ? 'wrap-reduced' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="wrap-backdrop">
      <section
        ref={frameRef}
        role="region"
        aria-label="Nodus Wrapped"
        className={frameClasses}
        data-palette={currentSlide.palette}
        style={{ '--beat': beatSeconds }}
        {...holdHandlers}
      >
        <div className="wrap-tap-layer" aria-hidden="true">
          <div className="wrap-tap-prev" data-zone="prev" />
          <div className="wrap-tap-next" data-zone="next" />
        </div>

        <header className="wrap-hud">
          <WrapProgress
            slides={slides}
            currentIndex={story.index}
            isPaused={story.isPaused}
            isStarted={story.isStarted}
            reducedMotion={systemReduced}
            onAdvance={handleAdvance}
          />
          <WrapControls
            isStarted={story.isStarted}
            isPaused={story.isPaused}
            isMuted={isMuted}
            isLastSlide={isLastSlide}
            onTogglePause={story.togglePause}
            onToggleMute={toggleMute}
            onSkipToEnd={handleSkipToEnd}
            onExit={handleExit}
          />
        </header>

        <p className="sr-only" aria-live="polite">
          {`Slide ${story.index + 1} of ${slides.length}: ${currentSlide.title}`}
        </p>

        <div key={`${currentSlide.id}-${story.index}`} className="wrap-slide-viewport">
          {renderSlide(currentSlide, {
            isActive: true,
            isStarted: story.isStarted,
            isPaused: story.isPaused,
            reducedMotion: systemReduced,
            onStart: handleStart,
            onReplay: story.replay,
            onExit: handleExit,
          })}
        </div>
      </section>
    </div>
  );
}

export default WrapStage;
