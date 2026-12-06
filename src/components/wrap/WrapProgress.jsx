/*
 * Segmented story progress bar where CSS animationend advances slides in sync.
 * Course concept: CSS animationend event, animation-play-state pausing, reduced-motion static bars.
 */
function WrapProgress({ slides = [], currentIndex = 0, isPaused = false, isStarted = false, reducedMotion = false, onAdvance }) {
  const lastIndex = slides.length - 1;

  return (
    <div className="wrap-progress-bar" aria-hidden="true">
      {slides.map((slide, idx) => {
        const isPast = idx < currentIndex;
        const isCurrent = idx === currentIndex;
        const isLast = idx === lastIndex || !slide.durationMs || slide.durationMs <= 0;

        if (isPast) {
          return (
            <div key={slide.id} className="wrap-progress-seg">
              <div className="wrap-progress-fill wrap-progress-fill-done" />
            </div>
          );
        }

        if (isCurrent) {
          if (isLast && isStarted) {
            return (
              <div key={slide.id} className="wrap-progress-seg">
                <div className="wrap-progress-fill wrap-progress-fill-done" />
              </div>
            );
          }
          if (!isStarted) {
            return (
              <div key={slide.id} className="wrap-progress-seg">
                <div className="wrap-progress-fill" />
              </div>
            );
          }
          if (reducedMotion) {
            return (
              <div key={slide.id} className="wrap-progress-seg">
                <div className="wrap-progress-fill wrap-progress-fill-done" />
              </div>
            );
          }
          return (
            <div key={slide.id} className="wrap-progress-seg">
              <div
                key={`${slide.id}-${currentIndex}`}
                className="wrap-progress-fill wrap-progress-fill-active"
                style={{
                  animationDuration: `${slide.durationMs}ms`,
                  animationPlayState: isPaused ? 'paused' : 'running',
                }}
                onAnimationEnd={onAdvance}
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
