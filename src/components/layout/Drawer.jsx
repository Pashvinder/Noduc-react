/*
 * Slide-out navigation drawer showing role-filtered links and student semester submenu.
 * Course concept: useRef focus management, accessible disclosure, role-based UI.
 */
import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { X, ChevronDown, ChevronRight, BookOpen, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useStudents } from '../../context/StudentContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getRoleLabel } from '../../utils/roleHome.js';
import { getDrawerLinks } from '../../utils/navConfig.js';
import Logo from '../Logo.jsx';
import '../../styles/Drawer.css';

function Drawer({ isOpen, onClose, triggerRef }) {
  const { role, signOut } = useAuth();
  const { students } = useStudents();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const closeBtnRef = useRef(null);
  const wasOpenRef = useRef(false);
  const prevPathRef = useRef(location.pathname);
  const [semOpen, setSemOpen] = useState(false);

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

  async function handleSignOut() {
    await signOut();
    onClose();
    showToast('Signed out');
    navigate('/', { replace: true });
  }

  const navItems = getDrawerLinks(role);
  const ownStudent = role === 'student' && students && students[0] ? students[0] : null;
  const maxSem = ownStudent ? Math.max(1, Number(ownStudent.semester) || 1) : 0;
  const semNumbers = Array.from({ length: maxSem }, (_, idx) => idx + 1);

  return (
    <>
      <div className={isOpen ? 'drawer-backdrop drawer-backdrop-open' : 'drawer-backdrop'} onClick={onClose} aria-hidden="true" />
      <aside id="app-drawer" aria-label="Navigation menu" aria-hidden={!isOpen} className={isOpen ? 'drawer-panel drawer-panel-open' : 'drawer-panel'}>
        <div className="drawer-header">
          <Link to="/" className="drawer-brand" aria-label="Nodus home" onClick={onClose}><Logo size={22} /></Link>
          <button ref={closeBtnRef} type="button" className="drawer-close-btn" onClick={onClose} aria-label="Close menu"><X size={20} /></button>
        </div>

        <nav className="drawer-nav" aria-label="App pages">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={getLinkClass} end={item.to === '/me'} onClick={onClose}>
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {role === 'student' && semNumbers.length > 0 && (
            <div className="drawer-sem-group">
              <button type="button" className="drawer-link drawer-sem-toggle" aria-expanded={semOpen} onClick={() => setSemOpen((prev) => !prev)}>
                <BookOpen size={18} aria-hidden="true" />
                <span className="drawer-sem-label">Semesters</span>
                {semOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </button>
              {semOpen && (
                <div className="drawer-sem-list">
                  {semNumbers.map((num) => (
                    <NavLink key={num} to={`/me/semester/${num}`} className={getLinkClass} onClick={onClose}>
                      <span>Sem {num}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          )}
        </nav>

        <div className="drawer-footer">
          <div className="drawer-role-info">
            <span className="drawer-role-label">Role: </span>
            <span className="drawer-role-value">{getRoleLabel(role)}</span>
          </div>
          {role && (
            <button type="button" className="drawer-signout-btn" onClick={handleSignOut}>
              <LogOut size={15} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

export default Drawer;
