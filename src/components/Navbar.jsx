/*
 * Responsive top navigation bar with mobile menu toggle.
 * Course concept: Semantic HTML (<nav>, <header>), Flexbox, responsive state.
 */
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import Button from './Button.jsx';
import '../styles/Navbar.css';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="navbar-header">
      <div className="navbar-inner">
        <a href="/" className="navbar-brand">
          Nodus
        </a>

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
          <a href="/" className="navbar-link">Dashboard</a>
          <a href="/students" className="navbar-link">Students</a>
          <a href="/battle" className="navbar-link">Battle</a>
          <a href="/career" className="navbar-link">Career</a>
          <a href="/teammates" className="navbar-link">Teammates</a>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
