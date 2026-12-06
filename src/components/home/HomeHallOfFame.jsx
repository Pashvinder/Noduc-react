/*
 * Hall of Fame podium displaying the top 3 students sorted by CGPA.
 * Course concept: Context API consumption, useMemo sorting, Avatar reuse.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Medal } from 'lucide-react';
import { useStudents } from '../../context/StudentContext.jsx';
import Avatar from '../Avatar.jsx';
import '../../styles/HomeSections.css';

function HomeHallOfFame() {
  const { students } = useStudents();

  const topThree = useMemo(() => {
    const valid = (students || []).filter((s) => Number(s.cgpa) > 0);
    return [...valid]
      .sort((a, b) => Number(b.cgpa) - Number(a.cgpa))
      .slice(0, 3);
  }, [students]);

  return (
    <section className="hof-section" aria-labelledby="hof-heading">
      <p id="hof-heading" className="section-eyebrow">
        Current Toppers
      </p>
      {topThree.length === 0 ? (
        <p className="hof-empty">No CGPA data found.</p>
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
