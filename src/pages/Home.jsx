/*
 * Public Home landing page styled as a campus notebook with floating pill navbar.
 * Course concept: Semantic HTML composition, public React Router route, CSS grid paper.
 */
import HomeNavbar from '../components/home/HomeNavbar.jsx';
import HomeHero from '../components/home/HomeHero.jsx';
import HomeInside from '../components/home/HomeInside.jsx';
import HomeMapStrip from '../components/home/HomeMapStrip.jsx';
import Footer from '../components/layout/Footer.jsx';
import '../styles/Home.css';

function Home() {
  return (
    <div className="home-page">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <HomeNavbar />
      <main id="main-content" tabIndex={-1} className="home-main">
        <HomeHero />
        <HomeInside />
        <HomeMapStrip />
      </main>
      <Footer />
    </div>
  );
}

export default Home;
