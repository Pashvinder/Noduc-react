/*
 * Hand-drawn inline SVG doodle accents and PNG doodle wrappers for the Home page.
 * Course concept: Inline SVG paths, interactive CSS animations, asset imports.
 */
import { useState } from 'react';
import bookImg from '../../assets/doodle/book.png';
import bookBwImg from '../../assets/doodle/book_bw.png';
import flyingPlaneImg from '../../assets/doodle/flying_plane.png';
import flyingPlaneBwImg from '../../assets/doodle/flying_plane_bw.png';
import formulaImg from '../../assets/doodle/formula.png';
import formulaBwImg from '../../assets/doodle/formula_bw.png';
import globeImg from '../../assets/doodle/globe.png';
import globeBwImg from '../../assets/doodle/globe_bw.png';
import lightBulbImg from '../../assets/doodle/light_bulb.png';
import lightBulbBwImg from '../../assets/doodle/light_bulb_bw.png';
import pencilImg from '../../assets/doodle/pencil.png';
import pencilBwImg from '../../assets/doodle/pencil_bw.png';
import '../../styles/HomeDoodles.css';

export const DOODLE_ASSETS = {
  book: bookImg,
  bookBw: bookBwImg,
  flyingPlane: flyingPlaneImg,
  flyingPlaneBw: flyingPlaneBwImg,
  formula: formulaImg,
  formulaBw: formulaBwImg,
  globe: globeImg,
  globeBw: globeBwImg,
  lightBulb: lightBulbImg,
  lightBulbBw: lightBulbBwImg,
  pencil: pencilImg,
  pencilBw: pencilBwImg,
};

export function ScribbleUnderline() {
  return (
    <svg className="doodle-underline" viewBox="0 0 180 18" fill="none" aria-hidden="true">
      <path
        d="M3 12C38 5 76 15 112 8C136 4 159 11 177 7"
        stroke="var(--primary)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M12 16C52 11 108 17 166 12"
        stroke="var(--primary)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CurvedArrow() {
  return (
    <svg className="doodle-arrow" viewBox="0 0 64 36" fill="none" aria-hidden="true">
      <path
        d="M58 24C44 8 24 8 8 18"
        stroke="var(--primary)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M14 10L6 19L17 22"
        stroke="var(--primary)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarBurst() {
  const [isSpinning, setIsSpinning] = useState(false);

  function triggerSpin() {
    setIsSpinning(true);
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      triggerSpin();
    }
  }

  return (
    <span
      role="button"
      tabIndex={0}
      aria-label="Spin star doodle"
      className={isSpinning ? 'doodle-star doodle-star-spin' : 'doodle-star'}
      onClick={triggerSpin}
      onKeyDown={handleKeyDown}
      onAnimationEnd={() => setIsSpinning(false)}
    >
      <svg viewBox="0 0 48 48" width="38" height="38" fill="none" aria-hidden="true">
        <path
          d="M24 4L27 18L41 12L30 23L43 30L28 29L30 44L22 31L11 40L17 27L4 23L18 19L12 7L22 17Z"
          stroke="var(--primary)"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function DoodleSticker({ src, className = '', depth = 0 }) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      data-depth={depth || undefined}
      className={`doodle-png doodle-wiggle ${className}`.trim()}
    />
  );
}
