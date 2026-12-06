/*
 * Public Home landing page for Nodus.
 * Course concept: Public React Router route, semantic HTML sections.
 */
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Footer from '../components/layout/Footer.jsx';

function Home() {
  return (
    <div>
      <main className="page-section">
        <h1>Every student. One map.</h1>
        <p>Track skills, projects, and student growth in one place.</p>
        <div>
          <Link to="/dashboard" className="dashboard-cta">
            <span>Dashboard</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default Home;
