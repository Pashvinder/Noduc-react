/*
 * Main application layout wrapper with Navbar and semantic main container.
 * Course concept: Semantic HTML (<main>), component composition.
 */
import Navbar from './Navbar.jsx';
import '../styles/AppLayout.css';

function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">{children}</main>
    </div>
  );
}

export default AppLayout;
