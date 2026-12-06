/*
 * Hero section of the Home page with headline, Dashboard CTA, and board slot.
 * Course concept: React Router Link, semantic header/section, responsive Grid.
 */
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

function HomeHero() {
  return (
    <section className="home-hero">
      <div className="home-hero-copy">
        <h1 className="home-hero-title">
          Every student. <span className="home-highlight-wrap">One map.</span>
        </h1>
        <p className="home-hero-sub">
          Keep student profiles, skills, projects, and comparisons in one place.
        </p>
        <div className="home-hero-cta-row">
          <Link to="/dashboard" className="home-cta-btn">
            <span>Dashboard</span>
            <ArrowRight size={18} className="home-cta-arrow" />
          </Link>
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
