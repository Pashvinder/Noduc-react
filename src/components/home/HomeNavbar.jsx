/*
 * Centered floating navbar on Home with role-scoped links, theme toggle, and home avatar.
 * Course concept: Fixed pill nav, React Router NavLink, responsive Drawer, AuthContext.
 */
import { useState, useRef, useCallback } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Moon, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useStudents } from '../../context/StudentContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { getRoleHome } from '../../utils/roleHome.js';
import { getHomeNavLinks, getUserAvatarSrc } from '../../utils/navConfig.js';
import Logo from '../Logo.jsx';
import Avatar from '../Avatar.jsx';
import Drawer from '../layout/Drawer.jsx';
import '../../styles/HomeNavbar.css';

function HomeNavbar() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { role, profile, userName } = useAuth();
  const { students } = useStudents();
  const { theme, toggleTheme } = useTheme();
  const hamburgerRef = useRef(null);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  function getLinkClass({ isActive }) {
    return isActive ? 'home-nav-link home-nav-link-active' : 'home-nav-link';
  }

  const navLinks = getHomeNavLinks(role);
  const avatarSrc = getUserAvatarSrc(role, profile, students);
  const roleHome = getRoleHome(role);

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
            {navLinks.map((item) => (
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
              <Link to={roleHome} className="home-nav-avatar-link" aria-label="Go to dashboard">
                <Avatar src={avatarSrc} name={userName || 'User'} size={32} />
              </Link>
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
