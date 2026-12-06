/*
 * Top control bar inside the Wrapped frame with logo, pause, mute, skip, and close buttons.
 * Course concept: Accessible icon buttons, aria-pressed state, stopPropagation over tap zones.
 */
import { Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import Logo from '../Logo.jsx';

function stopEvt(event) {
  event.stopPropagation();
}

function WrapControls({
  isStarted,
  isPaused,
  isMuted,
  isLastSlide,
  onTogglePause,
  onToggleMute,
  onSkipToEnd,
  onExit,
}) {
  return (
    <div className="wrap-controls" data-no-tap>
      <div className="wrap-brand">
        <Logo size={20} markOnly />
        <span className="wrap-brand-text">Nodus Wrapped</span>
      </div>

      <div className="wrap-control-btns">
        {isStarted && !isLastSlide && (
          <button
            type="button"
            className="wrap-icon-btn"
            aria-label={isPaused ? 'Resume story' : 'Pause story'}
            aria-pressed={isPaused}
            onPointerDown={stopEvt}
            onPointerUp={stopEvt}
            onClick={(e) => { stopEvt(e); onTogglePause(); }}
          >
            {isPaused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        )}

        <button
          type="button"
          className="wrap-icon-btn"
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          aria-pressed={isMuted}
          onPointerDown={stopEvt}
          onPointerUp={stopEvt}
          onClick={(e) => { stopEvt(e); onToggleMute(); }}
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>

        {!isLastSlide && (
          <button
            type="button"
            className="wrap-skip-btn"
            onPointerDown={stopEvt}
            onPointerUp={stopEvt}
            onClick={(e) => { stopEvt(e); onSkipToEnd(); }}
          >
            Skip to summary
          </button>
        )}

        <button
          type="button"
          className="wrap-icon-btn"
          aria-label="Exit wrapped"
          onPointerDown={stopEvt}
          onPointerUp={stopEvt}
          onClick={(e) => { stopEvt(e); onExit(); }}
        >
          <X size={17} />
        </button>
      </div>
    </div>
  );
}

export default WrapControls;
