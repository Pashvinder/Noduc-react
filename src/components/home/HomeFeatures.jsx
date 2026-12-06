/*
 * Four-column feature link grid adapting routes for students vs staff.
 * Course concept: CSS Grid, React Router Link, role-scoped links.
 */
import { Link } from 'react-router-dom';
import { FolderKanban, Printer, Swords, Compass, User, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useStudents } from '../../context/StudentContext.jsx';
import '../../styles/HomeSections.css';

function HomeFeatures() {
  const { role } = useAuth();
  const { students } = useStudents();
  const firstId = students && students[0] ? students[0].id : '1';

  const features = role === 'student'
    ? [
        { to: '/me', icon: FolderKanban, title: 'Semester Overview', desc: 'Track your CGPA, SGPA trend, and subject attendance.' },
        { to: '/me/reports', icon: FileText, title: 'Print Reports', desc: 'Export semester cards and full progress reports as PDF or CSV.' },
        { to: '/me/career', icon: Compass, title: 'My Career', desc: 'Explore career roles and skill gaps for your profile.' },
        { to: '/me/profile', icon: User, title: 'Edit Profile', desc: 'Update your photo, skills, timeline, and password.' },
      ]
    : [
        { to: '/students', icon: FolderKanban, title: 'Manage Student Profiles', desc: 'Add, edit, search and filter every student record in one place.' },
        { to: `/wrapped/${firstId}`, icon: Printer, title: 'Print Student Details', desc: "Export any student's full profile as a clean printable summary." },
        { to: '/battle', icon: Swords, title: 'Battle Mode', desc: 'Compare two students head-to-head across every stat that matters.' },
        { to: '/career', icon: Compass, title: 'Career Path', desc: 'Predict the best career track based on skills and academic profile.' },
      ];

  return (
    <section className="features-section" aria-label="Core features">
      {features.map((feat) => {
        const Icon = feat.icon;
        return (
          <Link key={feat.title} to={feat.to} className="feat-card">
            <div className="feat-icon" aria-hidden="true"><Icon size={28} /></div>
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
