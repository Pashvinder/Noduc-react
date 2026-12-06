/*
 * Displays a student's current mood tag pill.
 * Course concept: Functional component, props, conditional className.
 */
import '../styles/MoodTag.css';

const MOOD_TONE_MAP = {
  'On Fire': 'mood-tag-success',
  'Focused': 'mood-tag-primary',
  'Grinding': 'mood-tag-warning',
  'Chill': 'mood-tag-neutral',
  'Burnt Out': 'mood-tag-danger',
};

function MoodTag({ mood }) {
  if (!mood) {
    return null;
  }

  const toneClass = MOOD_TONE_MAP[mood] || 'mood-tag-neutral';
  return <span className={`mood-tag ${toneClass}`}>{mood}</span>;
}

export default MoodTag;
