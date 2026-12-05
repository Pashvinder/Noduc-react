/*
 * Teammate Finder page where Groq matches students to a user's project idea.
 * Course concept: Controlled form, async/await, loading/error/empty states.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStudents } from '../context/StudentContext.jsx';
import { findTeammates } from '../services/groq.js';
import Input from '../components/Input.jsx';
import Button from '../components/Button.jsx';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import '../styles/Teammates.css';

function Teammates() {
  const { students } = useStudents();
  const [projectIdea, setProjectIdea] = useState('');
  const [matches, setMatches] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function runSearch() {
    if (!projectIdea.trim()) {
      setErrorMessage('Please enter a project idea first.');
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    setHasSearched(true);
    try {
      const data = await findTeammates(projectIdea.trim(), students);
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
        <h1>Teammate Finder</h1>
      </header>

      <form onSubmit={handleSubmit} className="teammates-form">
        <Input
          id="project-idea"
          label="Project Idea"
          value={projectIdea}
          onChange={(e) => setProjectIdea(e.target.value)}
          placeholder="e.g. Build an AI study planner in React and Python"
          required
        />
        <Button type="submit" disabled={isLoading}>
          Find Teammates
        </Button>
      </form>

      {isLoading && <Loader message="Finding best teammates..." />}
      {errorMessage && <ErrorMessage message={errorMessage} onRetry={runSearch} />}

      {!isLoading && !errorMessage && hasSearched && matches.length === 0 && (
        <EmptyState title="No matches found" description="Try describing more skills needed." />
      )}

      {!isLoading && !errorMessage && matches.length > 0 && (
        <div className="teammates-grid">
          {matches.map((match) => (
            <article key={match.id || match.name} className="card teammate-card">
              <h2 className="teammate-name">
                <Link to={`/students/${match.id}`}>{match.name}</Link>
              </h2>
              <p className="teammate-reason">{match.reason}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Teammates;
