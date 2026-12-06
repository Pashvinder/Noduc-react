/*
 * Hero section of the Home page with headline, Dashboard CTA, doodles, and board slot.
 * Course concept: React Router Link, semantic header/section, responsive Grid.
 */
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DOODLE_ASSETS, ScribbleUnderline, CurvedArrow, DoodleSticker } from './Doodles.jsx';

function HomeHero() {
  return (
    <section className="home-hero">
      <DoodleSticker src={DOODLE_ASSETS.lightBulb} className="home-hero-doodle home-hero-doodle-bulb" />
      <DoodleSticker src={DOODLE_ASSETS.pencilBw} className="home-hero-doodle home-hero-doodle-pencil" />
      <DoodleSticker src={DOODLE_ASSETS.flyingPlaneBw} className="home-hero-doodle home-hero-doodle-plane" />
      <DoodleSticker src={DOODLE_ASSETS.formulaBw} className="home-hero-doodle home-hero-doodle-formula" />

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
        <div className="home-board-placeholder">Node board loading...</div>
      </div>
    </section>
  );
}

export default HomeHero;
