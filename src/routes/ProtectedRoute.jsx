/*
 * Route guard that redirects unauthenticated users to /login and enforces optional role.
 * Course concept: React Router protected routes, Navigate, conditional rendering.
 */
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function ProtectedRoute({ requiredRole = '', children }) {
  const { role } = useAuth();
  const location = useLocation();

  if (!role) {
    const returnTo = `${location.pathname}${location.search || ''}`;
    return <Navigate to="/login" replace state={{ from: returnTo }} />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return children || <Outlet />;
}

export default ProtectedRoute;
