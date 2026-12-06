/*
 * Reactive media-query hook tracking user prefers-reduced-motion accessibility preference.
 * Course concept: Custom hook, matchMedia listener, useEffect cleanup.
 */
import { useState, useEffect } from 'react';

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    function handleChange(event) {
      setReduced(event.matches);
    }
    if (mq.addEventListener) mq.addEventListener('change', handleChange);
    else if (mq.addListener) mq.addListener(handleChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', handleChange);
      else if (mq.removeListener) mq.removeListener(handleChange);
    };
  }, []);

  return reduced;
}

export default useReducedMotion;
