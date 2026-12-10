/*
 * Groq-powered Study Tips card sending only own weak subjects and low attendance.
 * Course concept: Async API call on user action, loading/error/retry states, privacy.
 */
import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { getStudyTips } from '../../services/groq.js';
import Button from '../Button.jsx';
import Loader from '../Loader.jsx';
import ErrorMessage from '../ErrorMessage.jsx';

function StudyTipsCard({ semester, weakSubjects, lowAttendance }) {
  const [tips, setTips] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGetTips() {
    setIsLoading(true);
    setError('');
    try {
      const data = await getStudyTips({ semester, weakSubjects, lowAttendance });
      setTips(Array.isArray(data.tips) ? data.tips.slice(0, 3) : []);
    } catch (err) {
      setError(err.message || 'Could not load study tips.');
      setTips([]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="card portal-panel">
      <div className="panel-header">
        <h2>Study tips</h2>
        <Button variant="secondary" size="small" onClick={handleGetTips} disabled={isLoading}>
          <Lightbulb size={15} aria-hidden="true" />
          <span>{isLoading ? 'Loading...' : 'Get tips'}</span>
        </Button>
      </div>
      <p className="goal-note">Uses only your weak subjects and attendance for this semester.</p>

      {isLoading && <Loader message="Generating study tips..." />}
      {error && <ErrorMessage message={error} onRetry={handleGetTips} />}
      {!isLoading && !error && tips.length > 0 && (
        <ol className="tips-list">
          {tips.map((tip, idx) => (
            <li key={idx}>{tip}</li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default StudyTipsCard;
