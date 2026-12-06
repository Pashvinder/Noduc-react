/*
 * Sticky inner top bar with hamburger drawer trigger, Logo, a11y controls, and ProfileMenu.
 * Course concept: useRef focus return, responsive bar, component composition.
 */
import { useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Logo from './Logo.jsx';
import Drawer from './layout/Drawer.jsx';
import ProfileMenu from './layout/ProfileMenu.jsx';
import AccessibilityControls from './layout/AccessibilityControls.jsx';
import '../styles/Navbar.css';

function Navbar() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const hamburgerRef = useRef(null);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  return (
    <>
      <header className="navbar-header">
        <div className="navbar-inner">
          <div className="navbar-left">
            <button
              ref={hamburgerRef}
              type="button"
              className="navbar-hamburger"
              onClick={() => setIsDrawerOpen((prev) => !prev)}
              aria-label={isDrawerOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isDrawerOpen}
              aria-controls="app-drawer"
            >
              <Menu size={20} />
            </button>
            <Link to="/" className="navbar-brand" aria-label="Nodus home">
              <Logo size={24} />
            </Link>
          </div>

          <div className="navbar-actions">
            <AccessibilityControls />
            <ProfileMenu />
          </div>
        </div>
      </header>

      <Drawer isOpen={isDrawerOpen} onClose={closeDrawer} triggerRef={hamburgerRef} />
    </>
  );
}

export default Navbar;
