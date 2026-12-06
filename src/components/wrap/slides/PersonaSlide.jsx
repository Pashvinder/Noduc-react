/*
 * Persona slide showcasing the rule-based Wrapped title and data-backed reason.
 * Course concept: Typography hierarchy, staggered Reveal, deterministic copy.
 */
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';

function PersonaSlide({ data }) {
  return (
    <div className="wrap-slide">
      <WrapDoodles variant={0} />

      <Reveal delay={0}>
        <span className="wrap-kicker">Your Nodus persona</span>
      </Reveal>

      <Reveal delay={140}>
        <h2 className="wrap-hero-num">{data.title}</h2>
      </Reveal>

      <Reveal delay={280}>
        <p className="wrap-hand">{data.reason}</p>
      </Reveal>
    </div>
  );
}

export default PersonaSlide;
