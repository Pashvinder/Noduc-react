/*
 * Hero section of the Home page with headline, Dashboard CTA, parallax doodles, and Node Board.
 * Course concept: useRef mousemove parallax, React Router Link, responsive Grid.
 */
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DOODLE_ASSETS, ScribbleUnderline, CurvedArrow, DoodleSticker } from './Doodles.jsx';
import HomeNodeBoard from './HomeNodeBoard.jsx';

function HomeHero() {
  const heroRef = useRef(null);

  useEffect(() => {
    const heroNode = heroRef.current;
    if (!heroNode || typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }

    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isTouch || prefersReduced) {
      return undefined;
    }

    function handleMouseMove(event) {
      const rect = heroNode.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const items = heroNode.querySelectorAll('[data-depth]');
      items.forEach((el) => {
        const depth = Number(el.getAttribute('data-depth')) || 0;
        const tx = (-dx * depth).toFixed(1);
        const ty = (-dy * depth).toFixed(1);
        el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      });
    }

    function handleMouseLeave() {
      const items = heroNode.querySelectorAll('[data-depth]');
      items.forEach((el) => {
        el.style.transform = 'translate3d(0, 0, 0)';
      });
    }

    heroNode.addEventListener('mousemove', handleMouseMove);
    heroNode.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      heroNode.removeEventListener('mousemove', handleMouseMove);
      heroNode.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <section ref={heroRef} className="home-hero">
      <DoodleSticker src={DOODLE_ASSETS.lightBulb} depth={0.03} className="home-hero-doodle home-hero-doodle-bulb" />
      <DoodleSticker src={DOODLE_ASSETS.pencilBw} depth={-0.025} className="home-hero-doodle home-hero-doodle-pencil" />
      <DoodleSticker src={DOODLE_ASSETS.flyingPlaneBw} depth={0.02} className="home-hero-doodle home-hero-doodle-plane" />
      <DoodleSticker src={DOODLE_ASSETS.formulaBw} depth={-0.02} className="home-hero-doodle home-hero-doodle-formula" />

      <div className="home-hero-copy">
        <h1 className="home-hero-title">
          Every student.{' '}
          <span className="home-highlight-wrap">
            One map.
            <ScribbleUnderline />
          </span>
        </h1>
        <p className="home-hero-sub">
          Keep student profiles, skills, projects, and comparisons in one place.
        </p>
        <div className="home-hero-cta-row">
          <Link to="/dashboard" className="home-cta-btn">
            <span>Dashboard</span>
            <ArrowRight size={18} className="home-cta-arrow" />
          </Link>
          <CurvedArrow />
          <span className="home-hand-note">start here</span>
        </div>
      </div>

      <div className="home-hero-board-slot">
        <HomeNodeBoard />
      </div>
    </section>
  );
}

export default HomeHero;
