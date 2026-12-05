/*
 * Displays a student's current mood tag pill.
 * Course concept: Functional component, props, conditional className.
 */
import '../styles/MoodTag.css';

function MoodTag({ mood }) {
  if (!mood) {
    return null;
  }

  return <span className="mood-tag">{mood}</span>;
}

export default MoodTag;
