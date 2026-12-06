/*
 * Teammate Finder page where Groq matches students to a user's project idea.
 * Course concept: Controlled form, async/await, loading/error/empty states.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useStudents } from '../context/StudentContext.jsx';
import { findTeammates } from '../services/groq.js';
import Input from '../components/Input.jsx';
import Avatar from '../components/Avatar.jsx';
import Button from '../components/Button.jsx';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import '../styles/Teammates.css';

const SAMPLE_IDEAS = [
  'React + Supabase campus event tracker',
  'Python ML attendance & grade predictor',
  'Real-time collaborative code review tool',
];

function Teammates() {
  const { students } = useStudents();
  const [projectIdea, setProjectIdea] = useState('');
  const [inputError, setInputError] = useState('');
  const [matches, setMatches] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function runSearch(overrideIdea) {
    const query = (typeof overrideIdea === 'string' ? overrideIdea : projectIdea).trim();
    if (!query) {
      setInputError('Describe your project idea or required skills to find matches.');
      return;
    }
    setInputError('');
    setIsLoading(true);
    setErrorMessage('');
    setHasSearched(true);
    try {
      const data = await findTeammates(query, students);
      setMatches(Array.isArray(data.matches) ? data.matches : []);
    } catch (error) {
      setErrorMessage(error.message || 'Failed to find teammates.');
      setMatches([]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    runSearch();
  }

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1>Teammate Finder</h1>
          <p className="teammates-subtitle">Match students to a project by skills and experience</p>
        </div>
      </header>

      <div className="card teammates-search-card">
        <form onSubmit={handleSubmit} className="teammates-form" noValidate>
          <Input
            id="project-idea"
            label="Project Idea"
            value={projectIdea}
            onChange={(e) => {
              setProjectIdea(e.target.value);
              if (inputError && e.target.value.trim()) setInputError('');
            }}
            placeholder="e.g. Build an AI study planner in React and Python"
            error={inputError}
            required
          />
          <div className="teammates-form-actions">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Matching...' : 'Find Teammates'}
            </Button>
          </div>
        </form>

        <div className="teammates-examples">
          <span className="teammates-examples-label">Try an example:</span>
          <div className="teammates-chips">
            {SAMPLE_IDEAS.map((idea) => (
              <button
                key={idea}
                type="button"
                className="teammates-chip"
                onClick={() => {
                  setProjectIdea(idea);
                  setInputError('');
                  runSearch(idea);
                }}
              >
                {idea}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading && <Loader message="Finding best teammates..." />}
      {errorMessage && <ErrorMessage message={errorMessage} onRetry={() => runSearch()} />}

      {!isLoading && !errorMessage && hasSearched && matches.length === 0 && (
        <EmptyState title="No matches found" description="Try describing more skills needed." />
      )}

      {!isLoading && !errorMessage && matches.length > 0 && (
        <div className="teammates-grid">
          {matches.map((match) => {
            const matchedStudent = students.find(
              (s) => String(s.id) === String(match.id) || s.name === match.name
            );
            return (
              <article key={match.id || match.name} className="card teammate-card">
                <div className="teammate-card-top">
                  <div className="teammate-identity">
                    <Avatar
                      src={matchedStudent ? matchedStudent.photo : ''}
                      name={match.name}
                      size={36}
                    />
                    <h2 className="teammate-name">
                      <Link to={`/students/${match.id}`}>{match.name}</Link>
                    </h2>
                  </div>
                  <Link to={`/students/${match.id}`} className="teammate-profile-link" aria-label={`View ${match.name}`}>
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
                <p className="teammate-reason">{match.reason}</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Teammates;
