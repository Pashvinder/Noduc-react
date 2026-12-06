/*
 * Wide map strip showing live student and department counts from StudentContext.
 * Course concept: Context API consumption, conditional rendering, IntersectionObserver.
 */
import { useMemo } from 'react';
import { useStudents } from '../../context/StudentContext.jsx';
import useReveal from '../../hooks/useReveal.js';

function HomeMapStrip() {
  const { students, isLoading } = useStudents();
  const [stripRef, isVisible] = useReveal();

  const departmentCount = useMemo(() => {
    const unique = new Set();
    for (let i = 0; i < students.length; i += 1) {
      if (students[i].branch) unique.add(students[i].branch);
    }
    return unique.size;
  }, [students]);

  return (
    <section
      id="map"
      ref={stripRef}
      className={isVisible ? 'home-map-strip home-reveal home-revealed' : 'home-map-strip home-reveal'}
    >
      <div className="home-map-inner">
        {!isLoading && students.length > 0 && (
          <p className="home-map-count tabular-nums">
            {students.length} students, {departmentCount} departments
          </p>
        )}
        <p className="home-map-sub">Built for student profiles, skills, and project teams.</p>
      </div>
    </section>
  );
}

export default HomeMapStrip;
