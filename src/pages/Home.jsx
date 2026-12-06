/*
 * Public Home landing page adapted from the original Nodus index page design.
 * Course concept: Semantic layout, component composition, React Router navigation.
 */
import SplashOverlay from '../components/home/SplashOverlay.jsx';
import HomeNavbar from '../components/home/HomeNavbar.jsx';
import HomeHero from '../components/home/HomeHero.jsx';
import HomeHallOfFame from '../components/home/HomeHallOfFame.jsx';
import HomeFeatures from '../components/home/HomeFeatures.jsx';
import Footer from '../components/layout/Footer.jsx';
import '../styles/Home.css';

function Home() {
  return (
    <div className="home-page">
      <SplashOverlay />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <HomeNavbar />
      <main id="main-content" tabIndex={-1} className="home-main">
        <HomeHero />
        <HomeHallOfFame />
        <HomeFeatures />
      </main>
      <Footer />
    </div>
  );
}

export default Home;
