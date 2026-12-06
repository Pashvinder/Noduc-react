/*
 * Four unevenly rotated notebook notes describing core Nodus features.
 * Course concept: IntersectionObserver scroll reveal, uneven CSS rotations.
 */
import useReveal from '../../hooks/useReveal.js';

const INSIDE_ITEMS = [
  { id: 'students', title: 'Students', desc: 'Search, sort, and check every record.', tilt: 'tilt-a' },
  { id: 'battle', title: 'Battle', desc: 'Compare two students across five real metrics.', tilt: 'tilt-b' },
  { id: 'career', title: 'Career', desc: 'Spot role fits and missing skills fast.', tilt: 'tilt-c' },
  { id: 'teammates', title: 'Teammates', desc: 'Match students to your next project idea.', tilt: 'tilt-d' },
];

function HomeInside() {
  const [sectionRef, isVisible] = useReveal();

  return (
    <section
      id="inside"
      ref={sectionRef}
      className={isVisible ? 'home-inside home-reveal home-revealed' : 'home-inside home-reveal'}
    >
      <h2 className="home-section-label">Inside the notebook</h2>
      <div className="home-inside-scatter">
        {INSIDE_ITEMS.map((item) => (
          <article key={item.id} className={`home-note-card ${item.tilt}`}>
            <h3 className="home-note-title">{item.title}</h3>
            <p className="home-note-desc">{item.desc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default HomeInside;
