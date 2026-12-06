/*
 * Responsive top navigation bar with React Router links, theme toggle, and logout.
 * Course concept: Context API consumption, conditional rendering, responsive layout.
 */
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import Button from './Button.jsx';
import Logo from './Logo.jsx';
import '../styles/Navbar.css';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { userName, role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  function getLinkClass({ isActive }) {
    return isActive ? 'navbar-link navbar-link-active' : 'navbar-link';
  }

  function handleLogout() {
    logout();
    setIsMenuOpen(false);
    navigate('/login', { replace: true });
  }

  return (
    <header className="navbar-header">
      <div className="navbar-inner">
        <NavLink
          to="/"
          className="navbar-brand"
          aria-label="Nodus home"
          onClick={() => setIsMenuOpen(false)}
        >
          <Logo size={24} />
        </NavLink>

        <nav
          aria-label="Primary navigation"
          className={isMenuOpen ? 'navbar-links navbar-links-open' : 'navbar-links'}
        >
          <NavLink to="/dashboard" className={getLinkClass} onClick={() => setIsMenuOpen(false)}>
            Dashboard
          </NavLink>
          <NavLink to="/students" className={getLinkClass} onClick={() => setIsMenuOpen(false)}>
            Students
          </NavLink>
          <NavLink to="/battle" className={getLinkClass} onClick={() => setIsMenuOpen(false)}>
            Battle
          </NavLink>
          <NavLink to="/career" className={getLinkClass} onClick={() => setIsMenuOpen(false)}>
            Career
          </NavLink>
          <NavLink to="/teammates" className={getLinkClass} onClick={() => setIsMenuOpen(false)}>
            Teammates
          </NavLink>
        </nav>

        <div className="navbar-actions">
          {role && (
            <span className="navbar-user-chip" title={`Signed in as ${userName || 'User'} (${role})`}>
              <span className="navbar-user-name">{userName || 'User'}</span>
              <span className="navbar-role-tag">{role}</span>
            </span>
          )}
          <Button
            variant="ghost"
            size="small"
            className="navbar-icon-btn"
            onClick={toggleTheme}
            ariaLabel={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </Button>
          {role && (
            <Button variant="secondary" size="small" onClick={handleLogout} ariaLabel="Sign out">
              <LogOut size={16} />
              <span className="navbar-logout-text">Sign out</span>
            </Button>
          )}
          <Button
            variant="ghost"
            size="small"
            className="navbar-toggle"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            ariaLabel={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
