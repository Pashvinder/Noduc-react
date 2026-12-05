/*
 * Horizontal progress bar showing a student's skill proficiency (0-100).
 * Course concept: Props, inline dynamic width style, semantic meter.
 */
import '../styles/SkillBar.css';

function SkillBar({ name, level }) {
  const clamped = Math.max(0, Math.min(100, Number(level) || 0));

  return (
    <div className="skill-bar-row">
      <div className="skill-bar-header">
        <span className="skill-bar-name">{name}</span>
        <span className="skill-bar-level">{clamped}%</span>
      </div>
      <div
        className="skill-bar-track"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={name}
      >
        <div className="skill-bar-fill" style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}

export default SkillBar;
