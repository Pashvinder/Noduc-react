/*
 * Pointer tap-vs-hold gesture hook: <200ms taps navigate (left 30% prev, right 70% next), >=200ms holds pause.
 * Course concept: Pointer events, useRef timers without re-renders, unmount cleanup.
 */
import { useRef, useEffect, useCallback } from 'react';

const HOLD_DELAY_MS = 200;

function isInteractiveTarget(target) {
  if (!target || typeof target.closest !== 'function') return false;
  return Boolean(target.closest('button, a, input, [data-no-tap]'));
}

function useHold({ frameRef, onPrev, onNext, onHoldStart, onHoldEnd, disabled = false }) {
  const timerRef = useRef(null);
  const isDownRef = useRef(false);
  const didHoldRef = useRef(false);
  const startPosRef = useRef({ x: 0, y: 0 });

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const onPointerDown = useCallback(
    (event) => {
      if (disabled) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (isInteractiveTarget(event.target)) return;

      isDownRef.current = true;
      didHoldRef.current = false;
      startPosRef.current = { x: event.clientX || 0, y: event.clientY || 0 };
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        didHoldRef.current = true;
        if (onHoldStart) onHoldStart();
      }, HOLD_DELAY_MS);
    },
    [disabled, clearTimer, onHoldStart]
  );

  const onPointerUp = useCallback(
    (event) => {
      clearTimer();
      if (!isDownRef.current) return;
      isDownRef.current = false;

      if (didHoldRef.current) {
        didHoldRef.current = false;
        if (onHoldEnd) onHoldEnd();
        return;
      }
      if (disabled || isInteractiveTarget(event.target)) return;

      const deltaY = Math.abs((event.clientY || 0) - startPosRef.current.y);
      if (deltaY > 28) return;

      const frameEl = frameRef ? frameRef.current : null;
      const rect = frameEl && frameEl.getBoundingClientRect ? frameEl.getBoundingClientRect() : null;
      if (rect && rect.width > 0) {
        const ratio = ((event.clientX || 0) - rect.left) / rect.width;
        if (ratio < 0.3) {
          if (onPrev) onPrev();
        } else if (onNext) {
          onNext();
        }
        return;
      }

      if (event.target && event.target.dataset && event.target.dataset.zone === 'prev') {
        if (onPrev) onPrev();
      } else if (event.target && event.target.dataset && event.target.dataset.zone === 'next') {
        if (onNext) onNext();
      } else if ((event.clientX || 0) < 120) {
        if (onPrev) onPrev();
      } else if (onNext) {
        onNext();
      }
    },
    [disabled, clearTimer, frameRef, onHoldEnd, onPrev, onNext]
  );

  const onPointerCancel = useCallback(() => {
    clearTimer();
    if (!isDownRef.current) return;
    isDownRef.current = false;
    if (didHoldRef.current) {
      didHoldRef.current = false;
      if (onHoldEnd) onHoldEnd();
    }
  }, [clearTimer, onHoldEnd]);

  return { onPointerDown, onPointerUp, onPointerCancel };
}

export default useHold;
