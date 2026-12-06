/*
 * Role-scoped navigation link configurations and avatar resolution helpers.
 * Course concept: Data-driven navigation, least-privilege UI, shared helpers.
 */
import {
  LayoutDashboard,
  Users,
  Swords,
  Compass,
  UserPlus,
  ShieldCheck,
  FileText,
  User,
} from 'lucide-react';

const photoModules = import.meta.glob('../assets/pashvinder.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});
export const ADMIN_DEFAULT_PHOTO = Object.values(photoModules)[0] || '';

const STAFF_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/students', label: 'Students', icon: Users },
  { to: '/battle', label: 'Battle', icon: Swords },
  { to: '/career', label: 'Career', icon: Compass },
  { to: '/teammates', label: 'Teammates', icon: UserPlus },
];

const ADMIN_EXTRA = { to: '/admin/users', label: 'Users', icon: ShieldCheck };

export function getDrawerLinks(role) {
  if (role === 'admin') {
    return [...STAFF_LINKS, ADMIN_EXTRA];
  }
  if (role === 'student') {
    return [
      { to: '/me', label: 'Overview', icon: LayoutDashboard },
      { to: '/me/reports', label: 'Reports', icon: FileText },
      { to: '/me/career', label: 'Career', icon: Compass },
      { to: '/me/profile', label: 'Profile', icon: User },
    ];
  }
  return STAFF_LINKS;
}

export function getHomeNavLinks(role) {
  if (role === 'student') {
    return [
      { to: '/me', label: 'Dashboard' },
      { to: '/me/reports', label: 'Reports' },
      { to: '/me/career', label: 'Career' },
      { to: '/me/profile', label: 'Profile' },
    ];
  }
  if (role === 'admin') {
    return [...STAFF_LINKS, ADMIN_EXTRA];
  }
  return STAFF_LINKS;
}

export function getFooterLinks(role) {
  return getDrawerLinks(role);
}

export function getUserAvatarSrc(role, profile, students) {
  if (profile && profile.avatar_url) {
    return profile.avatar_url;
  }
  if (role === 'admin') {
    return ADMIN_DEFAULT_PHOTO;
  }
  if (role === 'student' && Array.isArray(students) && students[0] && students[0].photo) {
    return students[0].photo;
  }
  return '';
}
