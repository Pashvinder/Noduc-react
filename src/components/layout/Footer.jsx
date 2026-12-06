/*
 * Compact application footer with brand, route links, course info, and repo link.
 * Course concept: Semantic HTML footer, CSS Grid responsive layout, React Router Link.
 */
import { Link } from 'react-router-dom';
import Logo from '../Logo.jsx';
import '../../styles/Footer.css';

const FOOTER_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/students', label: 'Students' },
  { to: '/battle', label: 'Battle' },
  { to: '/career', label: 'Career' },
  { to: '/teammates', label: 'Teammates' },
];

function Footer() {
  const year = new Date().getFullYear();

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
            {FOOTER_LINKS.map((item) => (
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
          <span className="tabular-nums">{year}</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
