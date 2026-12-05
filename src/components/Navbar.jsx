/*
 * Responsive top navigation bar with React Router NavLink items.
 * Course concept: React Router navigation, semantic HTML, mobile menu state.
 */
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Button from './Button.jsx';
import '../styles/Navbar.css';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function getLinkClass({ isActive }) {
    return isActive ? 'navbar-link navbar-link-active' : 'navbar-link';
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header className="navbar-header">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand" onClick={closeMenu}>
          Nodus
        </NavLink>

        <Button
          variant="ghost"
          size="small"
          className="navbar-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          ariaLabel="Toggle navigation menu"
        >
          {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </Button>

        <nav
          aria-label="Primary navigation"
          className={isMenuOpen ? 'navbar-links navbar-links-open' : 'navbar-links'}
        >
          <NavLink to="/" end className={getLinkClass} onClick={closeMenu}>
            Dashboard
          </NavLink>
          <NavLink to="/students" className={getLinkClass} onClick={closeMenu}>
            Students
          </NavLink>
          <NavLink to="/battle" className={getLinkClass} onClick={closeMenu}>
            Battle
          </NavLink>
          <NavLink to="/career" className={getLinkClass} onClick={closeMenu}>
            Career
          </NavLink>
          <NavLink to="/teammates" className={getLinkClass} onClick={closeMenu}>
            Teammates
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
