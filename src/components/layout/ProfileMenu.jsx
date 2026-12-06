/*
 * Profile avatar menu with hover, focus, and click dropdown for switch profile and sign out.
 * Course concept: useRef outside-click detection, keyboard Escape, Context auth actions.
 */
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCog, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import Avatar from '../Avatar.jsx';
import '../../styles/ProfileMenu.css';

const photoModules = import.meta.glob('../../assets/pashvinder.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});
const pashvinderPhoto = Object.values(photoModules)[0] || '';

function ProfileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const { role, logout } = useAuth();
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function handleOutsideClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        if (triggerRef.current) triggerRef.current.focus();
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  function handleBlur(event) {
    if (menuRef.current && !menuRef.current.contains(event.relatedTarget)) {
      setIsOpen(false);
    }
  }

  function handleSwitchProfile() {
    logout();
    setIsOpen(false);
    navigate('/login', { replace: true });
  }

  function handleSignOut() {
    logout();
    setIsOpen(false);
    navigate('/', { replace: true });
  }

  const roleText = role === 'admin' ? 'Admin' : 'Viewer';

  return (
    <div
      ref={menuRef}
      className="profile-menu"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onFocus={() => setIsOpen(true)}
      onBlur={handleBlur}
    >
      <button
        ref={triggerRef}
        type="button"
        className="profile-menu-trigger"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Profile menu"
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <Avatar src={pashvinderPhoto} name="Pashvinder Dhiman" size={34} />
      </button>

      {isOpen && (
        <div className="profile-menu-dropdown" role="menu">
          <div className="profile-menu-header">
            <span className="profile-menu-name">Pashvinder Dhiman</span>
            <span className="profile-menu-role">{roleText}</span>
          </div>
          <button
            type="button"
            role="menuitem"
            className="profile-menu-item"
            onClick={handleSwitchProfile}
          >
            <UserCog size={15} aria-hidden="true" />
            <span>Switch profile</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="profile-menu-item profile-menu-item-danger"
            onClick={handleSignOut}
          >
            <LogOut size={15} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default ProfileMenu;
