/*
 * Main application layout wrapper with Navbar, Outlet, and Footer.
 * Course concept: Navigation layout, multi-page SPA, Outlet.
 */
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './layout/Footer.jsx';
import '../styles/AppLayout.css';

function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="app-main">
        {children || <Outlet />}
      </main>
      <Footer />
    </div>
  );
}

export default AppLayout;
