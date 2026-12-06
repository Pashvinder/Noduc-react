/*
 * 404 Not Found page for unknown routes or missing student profiles.
 * Course concept: React Router wildcard (*) fallback route.
 */
import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import '../styles/NotFound.css';

function NotFound({ message = 'Page not found.' }) {
  return (
    <main className="not-found-page">
      <section className="not-found-card">
        <Link to="/" className="not-found-brand" aria-label="Nodus home">
          <Logo size={24} />
        </Link>
        <h1 className="not-found-code">404</h1>
        <h2 className="not-found-title">Page Not Found</h2>
        <p className="not-found-text">{message}</p>
        <Link to="/" className="not-found-link">
          Back to Home
        </Link>
      </section>
    </main>
  );
}

export default NotFound;
