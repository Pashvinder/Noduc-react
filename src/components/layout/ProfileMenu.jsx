/*
 * Profile avatar menu showing logged-in user, role label, and sign-out actions.
 * Course concept: useRef outside-click detection, keyboard Escape, Context auth actions.
 */
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCog, LogOut, Camera } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useStudents } from '../../context/StudentContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getRoleLabel } from '../../utils/roleHome.js';
import { getUserAvatarSrc } from '../../utils/navConfig.js';
import Avatar from '../Avatar.jsx';
import '../../styles/ProfileMenu.css';

function ProfileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const { role, profile, userName, signOut } = useAuth();
  const { students } = useStudents();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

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

  function handleOpenProfile() {
    setIsOpen(false);
    navigate(role === 'student' ? '/me/profile' : '/account');
  }

  async function handleSwitchAccount() {
    await signOut();
    setIsOpen(false);
    showToast('Signed out');
    navigate('/login', { replace: true });
  }

  async function handleSignOut() {
    await signOut();
    setIsOpen(false);
    showToast('Signed out');
    navigate('/', { replace: true });
  }

  const displayName = userName || 'User';
  const roleText = getRoleLabel(role);
  const avatarSrc = getUserAvatarSrc(role, profile, students);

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
        <Avatar src={avatarSrc} name={displayName} size={34} />
      </button>

      {isOpen && (
        <div className="profile-menu-dropdown" role="menu">
          <div className="profile-menu-header">
            <span className="profile-menu-name">{displayName}</span>
            <span className="profile-menu-role">{roleText}</span>
          </div>
          <button
            type="button"
            role="menuitem"
            className="profile-menu-item"
            onClick={handleOpenProfile}
          >
            <Camera size={15} aria-hidden="true" />
            <span>Profile & Photo</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="profile-menu-item"
            onClick={handleSwitchAccount}
          >
            <UserCog size={15} aria-hidden="true" />
            <span>Switch account</span>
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
