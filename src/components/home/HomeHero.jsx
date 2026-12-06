/*
 * Two-column Hero section with rotating phrases, floating doodles, and 3D UI preview.
 * Course concept: useEffect intervals, useRef mouse 3D CSS variables, Link navigation.
 */
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import planeBw from '../../assets/doodle/flying_plane_bw.png';
import bookBw from '../../assets/doodle/book_bw.png';
import bulbBw from '../../assets/doodle/light_bulb_bw.png';
import formulaBw from '../../assets/doodle/formula_bw.png';
import globeBw from '../../assets/doodle/globe_bw.png';
import pencilBw from '../../assets/doodle/pencil_bw.png';
import previewShot from '../../assets/temp_UI.png';
import '../../styles/HomeHero.css';

const PHRASES = [
  ['Manage', 'Student Profiles'],
  ['Track', 'Academic Progress'],
  ['View', 'Semester Wrapped'],
  ['Predict', 'Career Paths'],
  ['Compare', 'Student Growth'],
  ['Discover', 'Top Performers'],
  ['Match', 'Project Teammates'],
];

function HomeHero() {
  const { role } = useAuth();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const stageRef = useRef(null);
  const glareRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    let swapTimer;
    const interval = window.setInterval(() => {
      setIsFading(true);
      swapTimer = window.setTimeout(() => {
        setPhraseIndex((prev) => (prev + 1) % PHRASES.length);
        setIsFading(false);
      }, 420);
    }, 3000);

    return () => {
      window.clearInterval(interval);
      if (swapTimer) window.clearTimeout(swapTimer);
    };
  }, []);

  function handleStageMove(event) {
    const stage = stageRef.current;
    if (!stage || !window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    const rect = stage.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    stage.style.setProperty('--rx', `${(4 + ny * -6).toFixed(2)}deg`);
    stage.style.setProperty('--ry', `${(-8 + nx * 6).toFixed(2)}deg`);
    stage.style.setProperty('--tz', `${(-Math.max(Math.abs(nx), Math.abs(ny)) * 10).toFixed(2)}px`);
    if (glareRef.current) {
      glareRef.current.style.setProperty('--gx', `${((nx + 1) / 2) * 100}%`);
      glareRef.current.style.setProperty('--gy', `${((ny + 1) / 2) * 100}%`);
      glareRef.current.style.setProperty('--glare-o', '1');
    }
  }

  function handleStageLeave() {
    if (!stageRef.current) return;
    stageRef.current.style.setProperty('--rx', '4deg');
    stageRef.current.style.setProperty('--ry', '-8deg');
    stageRef.current.style.setProperty('--tz', '0px');
    if (glareRef.current) glareRef.current.style.setProperty('--glare-o', '0');
  }

  const [topText, bottomText] = PHRASES[phraseIndex];
  const lineStateClass = isFading ? 'text-line-hidden' : 'text-line-visible';
  let ctaPath = '/students';
  let ctaLabel = 'ADD STUDENT';
  if (role === 'student') {
    ctaPath = '/me';
    ctaLabel = 'MY PORTAL';
  } else if (role === 'viewer') {
    ctaPath = '/students';
    ctaLabel = 'VIEW STUDENTS';
  }

  return (
    <div className="home-hero-grid">
      <section className="hero-left">
        <div className="hero-f-content">
          <h1 className="hero-text-box" aria-live="polite">
            <span className={`hero-text-line hero-line-top ${lineStateClass}`}>{topText}</span>
            <span className={`hero-text-line hero-line-bottom ${lineStateClass}`}>{bottomText}</span>
          </h1>
          <p className="hero-label">Student Profile Management</p>
          <Link to={ctaPath} className="hero-button">{ctaLabel}</Link>
        </div>
        <div className="hero-doodles" aria-hidden="true">
          <img src={planeBw} className="hero-doodle hero-doodle-plane" alt="" />
          <img src={bookBw} className="hero-doodle hero-doodle-book" alt="" />
          <img src={bulbBw} className="hero-doodle hero-doodle-bulb" alt="" />
          <img src={formulaBw} className="hero-doodle hero-doodle-formula" alt="" />
          <img src={globeBw} className="hero-doodle hero-doodle-globe" alt="" />
          <img src={pencilBw} className="hero-doodle hero-doodle-pencil" alt="" />
        </div>
      </section>

      <section className="hero-right">
        <div className="hero-shot-wrap">
          <div ref={stageRef} className="shot-stage" onMouseMove={handleStageMove} onMouseLeave={handleStageLeave}>
            <img src={previewShot} alt="Student profile management interface preview" className="shot-img" />
            <div ref={glareRef} className="shot-glare" aria-hidden="true" />
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomeHero;
