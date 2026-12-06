/*
 * Segmented story progress bar where CSS animationend advances slides in sync.
 * Course concept: CSS animationend event, animation-play-state pausing, reduced-motion static bars.
 */
import { useRef, useEffect } from 'react';

function ActiveFill({ durationMs, isPaused, onAdvance }) {
  const fillRef = useRef(null);

  useEffect(() => {
    const el = fillRef.current;
    if (!el || !onAdvance) return undefined;
    function handleEnd() {
      onAdvance();
    }
    el.addEventListener('animationend', handleEnd);
    return () => el.removeEventListener('animationend', handleEnd);
  }, [onAdvance]);

  return (
    <div
      ref={fillRef}
      className="wrap-progress-fill wrap-progress-fill-active"
      style={{
        animationDuration: `${durationMs}ms`,
        animationPlayState: isPaused ? 'paused' : 'running',
      }}
    />
  );
}

function WrapProgress({ slides = [], currentIndex = 0, isPaused = false, isStarted = false, reducedMotion = false, onAdvance }) {
  const lastIndex = slides.length - 1;

  return (
    <div className="wrap-progress-bar" aria-hidden="true">
      {slides.map((slide, idx) => {
        const isPast = idx < currentIndex;
        const isCurrent = idx === currentIndex;
        const isLast = idx === lastIndex || !slide.durationMs || slide.durationMs <= 0;

        if (isPast || (isCurrent && isStarted && (isLast || reducedMotion))) {
          return (
            <div key={slide.id} className="wrap-progress-seg">
              <div className="wrap-progress-fill wrap-progress-fill-done" />
            </div>
          );
        }

        if (isCurrent && isStarted) {
          return (
            <div key={slide.id} className="wrap-progress-seg">
              <ActiveFill
                key={`${slide.id}-${currentIndex}`}
                durationMs={slide.durationMs}
                isPaused={isPaused}
                onAdvance={onAdvance}
              />
            </div>
          );
        }

        return (
          <div key={slide.id} className="wrap-progress-seg">
            <div className="wrap-progress-fill" />
          </div>
        );
      })}
    </div>
  );
}

export default WrapProgress;
