/*
 * Main application layout wrapper with Navbar and React Router Outlet.
 * Course concept: Navigation layout, multi-page SPA, Outlet.
 */
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import '../styles/AppLayout.css';

function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">{children || <Outlet />}</main>
    </div>
  );
}

export default AppLayout;
