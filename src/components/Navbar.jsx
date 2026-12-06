/*
 * Sticky inner top bar with hamburger drawer trigger, Logo, theme toggle, and ProfileMenu.
 * Course concept: Context API consumption, useRef focus return, responsive bar.
 */
import { useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import Button from './Button.jsx';
import Logo from './Logo.jsx';
import Drawer from './layout/Drawer.jsx';
import ProfileMenu from './layout/ProfileMenu.jsx';
import '../styles/Navbar.css';

function Navbar() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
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
            <Button
              variant="ghost"
              size="small"
              className="navbar-icon-btn"
              onClick={toggleTheme}
              ariaLabel={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </Button>
            <ProfileMenu />
          </div>
        </div>
      </header>

      <Drawer isOpen={isDrawerOpen} onClose={closeDrawer} triggerRef={hamburgerRef} />
    </>
  );
}

export default Navbar;
