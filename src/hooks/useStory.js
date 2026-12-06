/*
 * Story state machine managing active slide index, Start gate, pause/resume, and navigation.
 * Course concept: Custom React hook, clamped state transitions, useCallback stability.
 */
import { useState, useCallback } from 'react';

function useStory(totalSlides = 0) {
  const [rawIndex, setRawIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isStarted, setIsStarted] = useState(false);

  const index = totalSlides <= 0 ? 0 : Math.min(rawIndex, totalSlides - 1);

  const start = useCallback(() => {
    setIsStarted(true);
    setIsPaused(false);
    setRawIndex((prev) => (prev === 0 && totalSlides > 1 ? 1 : prev));
  }, [totalSlides]);

  const next = useCallback(() => {
    setIsPaused(false);
    setRawIndex((prev) => (prev < totalSlides - 1 ? prev + 1 : prev));
  }, [totalSlides]);

  const prev = useCallback(() => {
    setIsPaused(false);
    setRawIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  const goTo = useCallback(
    (target) => {
      if (totalSlides <= 0) return;
      const clamped = Math.max(0, Math.min(totalSlides - 1, Number(target) || 0));
      setIsPaused(false);
      setRawIndex(clamped);
    },
    [totalSlides]
  );

  const pause = useCallback(() => {
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    setIsPaused(false);
  }, []);

  const togglePause = useCallback(() => {
    setIsPaused((prevPaused) => !prevPaused);
  }, []);

  const replay = useCallback(() => {
    setIsStarted(true);
    setIsPaused(false);
    setRawIndex(totalSlides > 1 ? 1 : 0);
  }, [totalSlides]);

  return {
    index,
    isPaused,
    isStarted,
    start,
    next,
    prev,
    goTo,
    pause,
    resume,
    togglePause,
    replay,
  };
}

export default useStory;
