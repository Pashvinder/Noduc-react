/*
 * SGPA reveal slide with 1-second suspense pause, count-up, and semester delta arrow.
 * Course concept: Delayed CountUp via requestAnimationFrame, conditional delta display.
 */
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';
import CountUp from '../CountUp.jsx';
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';

function SgpaSlide({ data, isActive, isPaused }) {
  const hasDelta = data.delta !== null && data.delta !== undefined;
  let DeltaIcon = Minus;
  let deltaText = '0.00';
  if (hasDelta) {
    if (data.delta > 0) {
      DeltaIcon = ArrowUp;
      deltaText = `+${Number(data.delta).toFixed(2)}`;
    } else if (data.delta < 0) {
      DeltaIcon = ArrowDown;
      deltaText = Number(data.delta).toFixed(2);
    }
  }

  return (
    <div className="wrap-slide">
      <WrapDoodles variant={2} />

      <Reveal delay={0}>
        <span className="wrap-kicker">Sem {data.sem} SGPA</span>
      </Reveal>

      <Reveal delay={150}>
        <div className="wrap-hero-num">
          <CountUp
            target={data.sgpa}
            decimals={2}
            delayMs={900}
            durationMs={1200}
            start={isActive}
            isPaused={isPaused}
          />
        </div>
      </Reveal>

      {hasDelta && (
        <Reveal delay={350}>
          <div className="wrap-delta-row tabular-nums">
            <DeltaIcon size={20} aria-hidden="true" />
            <span>{deltaText} vs Sem {data.sem - 1}</span>
          </div>
        </Reveal>
      )}

      <Reveal delay={450}>
        <p className="wrap-hand">{data.line}</p>
      </Reveal>
    </div>
  );
}

export default SgpaSlide;
