/*
 * Four-column feature link grid matching the original Nodus index page.
 * Course concept: CSS Grid, React Router Link, Lucide icons.
 */
import { Link } from 'react-router-dom';
import { FolderKanban, Printer, Swords, Compass } from 'lucide-react';
import { useStudents } from '../../context/StudentContext.jsx';
import '../../styles/HomeSections.css';

function HomeFeatures() {
  const { students } = useStudents();
  const firstId = students && students[0] ? students[0].id : '1';

  const features = [
    {
      to: '/students',
      icon: FolderKanban,
      title: 'Manage Student Profiles',
      desc: 'Add, edit, search and filter every student record in one place.',
    },
    {
      to: `/wrapped/${firstId}`,
      icon: Printer,
      title: 'Print Student Details',
      desc: "Export any student's full profile as a clean printable summary.",
    },
    {
      to: '/battle',
      icon: Swords,
      title: 'Battle Mode',
      desc: 'Compare two students head-to-head across every stat that matters.',
    },
    {
      to: '/career',
      icon: Compass,
      title: 'Career Path',
      desc: 'Predict the best career track based on skills and academic profile.',
    },
  ];

  return (
    <section className="features-section" aria-label="Core features">
      {features.map((feat) => {
        const Icon = feat.icon;
        return (
          <Link key={feat.title} to={feat.to} className="feat-card">
            <div className="feat-icon" aria-hidden="true">
              <Icon size={28} />
            </div>
            <h3 className="feat-title">{feat.title}</h3>
            <p className="feat-desc">{feat.desc}</p>
            <span className="feat-cta">Open -&gt;</span>
          </Link>
        );
      })}
    </section>
  );
}

export default HomeFeatures;
