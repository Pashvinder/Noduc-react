/*
 * Compact application footer hiding links the active role cannot access.
 * Course concept: Semantic HTML footer, CSS Grid responsive layout, role-scoped links.
 */
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { getFooterLinks } from '../../utils/navConfig.js';
import Logo from '../Logo.jsx';
import '../../styles/Footer.css';

const BUILD_YEAR = 2026;

function Footer() {
  const { role } = useAuth();
  const links = getFooterLinks(role);

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-top">
          <div className="site-footer-brand">
            <Link to="/" className="site-footer-logo" aria-label="Nodus home">
              <Logo size={22} />
            </Link>
            <p className="site-footer-tagline">Student profiles, compared and mapped.</p>
          </div>

          <nav className="site-footer-links" aria-label="Footer navigation">
            {links.map((item) => (
              <Link key={item.to} to={item.to} className="site-footer-link">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="site-footer-course">
            <p>Front End Engineering-II, 25CSE0203</p>
            <p>Chitkara University</p>
          </div>
        </div>

        <div className="site-footer-bottom">
          <span>Built by Pashvinder Dhiman</span>
          <span className="site-footer-dot" aria-hidden="true">·</span>
          <a
            href="https://github.com/Pashvinder/Noduc-react"
            target="_blank"
            rel="noreferrer"
            className="site-footer-link"
          >
            GitHub
          </a>
          <span className="site-footer-dot" aria-hidden="true">·</span>
          <span className="tabular-nums">{BUILD_YEAR}</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
