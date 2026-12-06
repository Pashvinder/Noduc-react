/*
 * Signs out the active user after 30 minutes without mouse, key, touch, or scroll activity.
 * Course concept: Custom hook, useRef timer, useEffect DOM event cleanup.
 */
import { useEffect, useRef } from 'react';

const IDLE_EVENTS = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
const DEFAULT_TIMEOUT_MS = 30 * 60 * 1000;

function useIdleSignOut({ isAuthenticated, onIdle, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const timerRef = useRef(null);
  const onIdleRef = useRef(onIdle);

  useEffect(() => {
    onIdleRef.current = onIdle;
  }, [onIdle]);

  useEffect(() => {
    if (!isAuthenticated) {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return undefined;
    }

    function resetTimer() {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        if (onIdleRef.current) {
          onIdleRef.current();
        }
      }, timeoutMs);
    }

    resetTimer();
    for (let i = 0; i < IDLE_EVENTS.length; i += 1) {
      window.addEventListener(IDLE_EVENTS[i], resetTimer, { passive: true });
    }

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      for (let i = 0; i < IDLE_EVENTS.length; i += 1) {
        window.removeEventListener(IDLE_EVENTS[i], resetTimer);
      }
    };
  }, [isAuthenticated, timeoutMs]);
}

export default useIdleSignOut;
