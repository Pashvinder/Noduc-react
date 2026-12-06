/*
 * Centered floating navbar on Home with all app links, drawer trigger, and theme toggle.
 * Course concept: Fixed pill nav, React Router NavLink, responsive Drawer, AuthContext.
 */
import { useState, useRef, useCallback } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Moon, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import Logo from '../Logo.jsx';
import Drawer from '../layout/Drawer.jsx';
import ProfileMenu from '../layout/ProfileMenu.jsx';
import '../../styles/HomeNavbar.css';

const HOME_NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/students', label: 'Students' },
  { to: '/battle', label: 'Battle' },
  { to: '/career', label: 'Career' },
  { to: '/teammates', label: 'Teammates' },
];

function HomeNavbar() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { role } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const hamburgerRef = useRef(null);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  function getLinkClass({ isActive }) {
    return isActive ? 'home-nav-link home-nav-link-active' : 'home-nav-link';
  }

  return (
    <>
      <header className="home-nav-wrap">
        <nav className="home-nav-pill" aria-label="Home navigation">
          <div className="home-nav-left">
            <button
              ref={hamburgerRef}
              type="button"
              className="home-nav-hamburger"
              onClick={() => setIsDrawerOpen((prev) => !prev)}
              aria-label={isDrawerOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isDrawerOpen}
              aria-controls="app-drawer"
            >
              <Menu size={18} />
            </button>
            <Link to="/" className="home-nav-brand" aria-label="Nodus home">
              <Logo size={24} />
            </Link>
          </div>

          <div className="home-nav-links">
            {HOME_NAV_LINKS.map((item) => (
              <NavLink key={item.to} to={item.to} className={getLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="home-nav-right">
            <button
              type="button"
              className="home-nav-theme"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>
            {role ? (
              <ProfileMenu />
            ) : (
              <Link to="/login" className="home-nav-signin">
                Sign in
              </Link>
            )}
          </div>
        </nav>
      </header>

      <Drawer isOpen={isDrawerOpen} onClose={closeDrawer} triggerRef={hamburgerRef} />
    </>
  );
}

export default HomeNavbar;
