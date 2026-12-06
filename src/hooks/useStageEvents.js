/*
 * Keyboard shortcuts and document visibilitychange auto-pause hook for WrapStage.
 * Course concept: Global event listeners, visibilitychange API, useRef auto-pause tracking.
 */
import { useEffect, useRef } from 'react';

function useStageEvents({ story, isLastSlide, onExit, onToggleMute, setTabHidden }) {
  const autoPausedRef = useRef(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onExit();
        return;
      }
      if (event.key === 'm' || event.key === 'M') {
        onToggleMute();
        return;
      }
      if (!story.isStarted) return;
      if (event.key === 'ArrowRight') {
        story.next();
      } else if (event.key === 'ArrowLeft') {
        story.prev();
      } else if (event.key === ' ' && !isLastSlide) {
        event.preventDefault();
        story.togglePause();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [story, isLastSlide, onExit, onToggleMute]);

  useEffect(() => {
    function handleVisibility() {
      if (document.hidden) {
        setTabHidden(true);
        if (story.isStarted && !story.isPaused) {
          autoPausedRef.current = true;
          story.pause();
        }
      } else {
        setTabHidden(false);
        if (autoPausedRef.current) {
          autoPausedRef.current = false;
          story.resume();
        }
      }
    }
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [story, setTabHidden]);
}

export default useStageEvents;
