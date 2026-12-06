/*
 * Hall of Fame podium displaying top 3 students by CGPA (hidden for student accounts).
 * Course concept: Context API consumption, privacy guard, useMemo sorting.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Medal } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useStudents } from '../../context/StudentContext.jsx';
import Avatar from '../Avatar.jsx';
import '../../styles/HomeSections.css';

function HomeHallOfFame() {
  const { role } = useAuth();
  const { students } = useStudents();

  const topThree = useMemo(() => {
    const valid = (students || []).filter((s) => Number(s.cgpa) > 0);
    return [...valid]
      .sort((a, b) => Number(b.cgpa) - Number(a.cgpa))
      .slice(0, 3);
  }, [students]);

  if (role === 'student') {
    return null;
  }

  return (
    <section className="hof-section" aria-labelledby="hof-heading">
      <p id="hof-heading" className="section-eyebrow">
        Current Toppers
      </p>
      {topThree.length === 0 ? (
        <p className="hof-empty">Sign in to view cohort toppers.</p>
      ) : (
        <div className="hof-podium">
          {topThree.map((student, idx) => (
            <Link
              key={student.id}
              to={`/students/${student.id}`}
              className={idx === 0 ? 'hof-card hof-gold' : 'hof-card'}
            >
              <span className="hof-rank" aria-label={`Rank ${idx + 1}`}>
                {idx === 0 ? <Trophy size={24} /> : <Medal size={22} />}
                <span>#{idx + 1}</span>
              </span>
              <Avatar src={student.photo} name={student.name} size={72} />
              <p className="hof-name">{student.name}</p>
              <p className="hof-cgpa tabular-nums">{Number(student.cgpa).toFixed(2)} CGPA</p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default HomeHallOfFame;
