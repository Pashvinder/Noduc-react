/*
 * Animated numeric count-up hook using requestAnimationFrame with easing and reduced-motion support.
 * Course concept: requestAnimationFrame loop, ease-out interpolation, unmount cleanup.
 */
import { useState, useEffect, useRef } from 'react';
import useReducedMotion from './useReducedMotion.js';

function formatNum(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function useCountUp(target, { durationMs = 1200, decimals = 0, start = true, delayMs = 0, isPaused = false } = {}) {
  const reducedMotion = useReducedMotion();
  const numericTarget = Number(target) || 0;
  const [value, setValue] = useState(0);
  const pausedRef = useRef(isPaused);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    if (reducedMotion || !start || typeof window === 'undefined' || !window.requestAnimationFrame) {
      return undefined;
    }

    let frameId = 0;
    let lastTime = null;
    let elapsed = 0;
    let startedDelay = 0;

    function tick(now) {
      if (lastTime === null) lastTime = now;
      const dt = now - lastTime;
      lastTime = now;

      if (!pausedRef.current) {
        if (startedDelay < delayMs) {
          startedDelay += dt;
        } else {
          elapsed += dt;
        }
      }

      const progress = durationMs <= 0 ? 1 : Math.min(1, elapsed / durationMs);
      const eased = 1 - (1 - progress) ** 3;
      setValue(formatNum(numericTarget * eased, decimals));

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    frameId = window.requestAnimationFrame(tick);
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [numericTarget, durationMs, decimals, start, delayMs, reducedMotion]);

  if (reducedMotion || !start) {
    return numericTarget;
  }
  return value;
}

export default useCountUp;
