/*
 * Role-based route guard redirecting unauthenticated users to /login and wrong roles home.
 * Course concept: React Router Navigate, Outlet, role-based access control, loading state.
 */
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getRoleHome } from '../utils/roleHome.js';
import Loader from '../components/Loader.jsx';

function RoleRoute({ roles = [], children }) {
  const { role, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <Loader message="Loading..." showLogo />;
  }

  if (!role) {
    const returnTo = `${location.pathname}${location.search || ''}`;
    return <Navigate to="/login" replace state={{ from: returnTo }} />;
  }

  if (Array.isArray(roles) && roles.length > 0 && !roles.includes(role)) {
    return <Navigate to={getRoleHome(role)} replace />;
  }

  return children || <Outlet />;
}

export default RoleRoute;
