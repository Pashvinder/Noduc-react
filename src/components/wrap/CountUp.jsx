/*
 * Animated numeric display component powered by useCountUp with tabular numerals.
 * Course concept: Custom hook integration, numeric formatting, suffix/prefix props.
 */
import useCountUp from '../../hooks/useCountUp.js';

function CountUp({
  target = 0,
  durationMs = 1200,
  decimals = 0,
  start = true,
  delayMs = 0,
  isPaused = false,
  suffix = '',
  className = '',
}) {
  const val = useCountUp(target, { durationMs, decimals, start, delayMs, isPaused });
  const text = Number(val).toFixed(decimals);

  return (
    <span className={`tabular-nums ${className}`.trim()}>
      {text}
      {suffix}
    </span>
  );
}

export default CountUp;
