/*
 * Custom hook that delays updating a value until the user stops typing.
 * Course concept: Custom hooks, useState, useEffect cleanup with setTimeout.
 */
import { useState, useEffect } from 'react';

function useDebounce(value, delayMs = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      clearTimeout(timerId);
    };
  }, [value, delayMs]);

  return debouncedValue;
}

export default useDebounce;
