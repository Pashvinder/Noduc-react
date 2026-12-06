/*
 * Role helpers mapping database role keys to home routes and UI labels.
 * Course concept: Pure utility functions, role-based routing defaults.
 */
export function getRoleHome(role) {
  if (role === 'student') {
    return '/me';
  }
  return '/dashboard';
}

export function getRoleLabel(role) {
  if (role === 'admin') return 'Admin';
  if (role === 'student') return 'Student';
  if (role === 'viewer') return 'User';
  return 'Guest';
}

export function normalizeAccountType(accountType) {
  if (accountType === 'student') return 'student';
  if (accountType === 'admin') return 'admin';
  return 'viewer';
}
