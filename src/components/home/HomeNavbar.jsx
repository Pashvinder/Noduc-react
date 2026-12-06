/*
 * Centered floating pill navbar used exclusively on the public Home page.
 * Course concept: Fixed positioning, anchor navigation, ThemeContext consumption.
 */
import { Link } from 'react-router-dom';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import Logo from '../Logo.jsx';
import '../../styles/HomeNavbar.css';

function HomeNavbar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="home-nav-wrap">
      <nav className="home-nav-pill" aria-label="Home navigation">
        <Link to="/" className="home-nav-brand" aria-label="Nodus home">
          <Logo size={22} />
        </Link>

        <div className="home-nav-links">
          <a href="#inside" className="home-nav-link">
            Inside
          </a>
          <a href="#map" className="home-nav-link">
            Map
          </a>
        </div>

        <button
          type="button"
          className="home-nav-theme"
          onClick={toggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
        </button>
      </nav>
    </header>
  );
}

export default HomeNavbar;
