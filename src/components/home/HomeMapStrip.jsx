/*
 * Wide map strip showing live student and department counts, star burst, and sticky note.
 * Course concept: Context API consumption, conditional rendering, IntersectionObserver.
 */
import { useMemo } from 'react';
import { useStudents } from '../../context/StudentContext.jsx';
import useReveal from '../../hooks/useReveal.js';
import { StarBurst } from './Doodles.jsx';
import StickyNote from './StickyNote.jsx';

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
        <div className="home-map-top">
          <div>
            {!isLoading && students.length > 0 && (
              <p className="home-map-count tabular-nums">
                {students.length} students, {departmentCount} departments
              </p>
            )}
            <p className="home-map-sub">Built for student profiles, skills, and project teams.</p>
          </div>
          <div className="home-map-extras">
            <StickyNote text="roll no. is the key" />
            <StarBurst />
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeMapStrip;
