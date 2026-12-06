/*
 * Slide-out left navigation drawer with focus management, Esc, and overlay close.
 * Course concept: useRef focus management, useEffect listeners, React Router NavLink.
 */
import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { X, LayoutDashboard, Users, Swords, Compass, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import Logo from '../Logo.jsx';
import '../../styles/Drawer.css';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/students', label: 'Students', icon: Users },
  { to: '/battle', label: 'Battle', icon: Swords },
  { to: '/career', label: 'Career', icon: Compass },
  { to: '/teammates', label: 'Teammates', icon: UserPlus },
];

function Drawer({ isOpen, onClose, triggerRef }) {
  const { role } = useAuth();
  const location = useLocation();
  const closeBtnRef = useRef(null);
  const wasOpenRef = useRef(false);
  const prevPathRef = useRef(location.pathname);

  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      if (isOpen) onClose();
    }
  }, [location.pathname, isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      if (closeBtnRef.current) closeBtnRef.current.focus();

      function handleKeyDown(event) {
        if (event.key === 'Escape') onClose();
      }
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      if (triggerRef && triggerRef.current) triggerRef.current.focus();
    }
    return undefined;
  }, [isOpen, onClose, triggerRef]);

  function getLinkClass({ isActive }) {
    return isActive ? 'drawer-link drawer-link-active' : 'drawer-link';
  }

  return (
    <>
      <div
        className={isOpen ? 'drawer-backdrop drawer-backdrop-open' : 'drawer-backdrop'}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        id="app-drawer"
        aria-label="Navigation menu"
        aria-hidden={!isOpen}
        className={isOpen ? 'drawer-panel drawer-panel-open' : 'drawer-panel'}
      >
        <div className="drawer-header">
          <Link to="/" className="drawer-brand" aria-label="Nodus home" onClick={onClose}>
            <Logo size={22} />
          </Link>
          <button
            ref={closeBtnRef}
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="drawer-nav" aria-label="App pages">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={getLinkClass} onClick={onClose}>
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="drawer-footer">
          <span className="drawer-role-label">Role:</span>
          <span className="drawer-role-value">{role || 'viewer'}</span>
        </div>
      </aside>
    </>
  );
}

export default Drawer;
