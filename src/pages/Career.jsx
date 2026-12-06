/*
 * Career Path Predictor page powered by the Groq API.
 * Course concept: useEffect, async/await, loading/error/empty states, third-party API.
 */
import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { useStudents } from '../context/StudentContext.jsx';
import { predictCareer } from '../services/groq.js';
import Select from '../components/Select.jsx';
import Button from '../components/Button.jsx';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import '../styles/Career.css';

function Career() {
  const { students } = useStudents();
  const [selectedId, setSelectedId] = useState(students[0] ? String(students[0].id) : '');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const selectedStudent = students.find((s) => String(s.id) === selectedId) || students[0];

  const loadPrediction = useCallback(async () => {
    if (!selectedStudent) {
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await predictCareer(selectedStudent);
      setResult(data);
    } catch (error) {
      setErrorMessage(error.message || 'Could not load career prediction.');
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  }, [selectedStudent]);

  useEffect(() => {
    loadPrediction();
  }, [loadPrediction]);

  if (students.length === 0) {
    return (
      <section className="page-section">
        <h1>Career Path Predictor</h1>
        <EmptyState title="No students available" description="Add a student first." />
      </section>
    );
  }

  const options = students.map((s) => ({ value: String(s.id), label: `${s.name} (${s.branch})` }));
  const roles = result && Array.isArray(result.roles) ? result.roles : [];
  const gaps = result && Array.isArray(result.skillGaps) ? result.skillGaps : [];
  const topSkills = Array.isArray(selectedStudent.skills)
    ? selectedStudent.skills.slice(0, 4).map((s) => s.name)
    : [];

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1>Career Path Predictor</h1>
          <p className="career-subtitle">Role recommendations and skill gaps based on student profile</p>
        </div>
        <Button variant="secondary" size="small" onClick={loadPrediction} disabled={isLoading}>
          <RefreshCw size={15} />
          <span>{isLoading ? 'Analyzing...' : 'Refresh Analysis'}</span>
        </Button>
      </header>

      <div className="card career-controls-card">
        <div className="career-select">
          <Select
            id="career-student"
            label="Select Student"
            value={String(selectedStudent.id)}
            onChange={(e) => setSelectedId(e.target.value)}
            options={options}
          />
        </div>
        <div className="career-student-summary">
          <span className="tabular-nums">
            <strong>{selectedStudent.branch}</strong> · Sem {selectedStudent.semester} · CGPA {selectedStudent.cgpa}
          </span>
          {topSkills.length > 0 && (
            <span className="career-skills-preview">
              Skills: {topSkills.join(', ')}
            </span>
          )}
        </div>
      </div>

      {isLoading && <Loader message="Analyzing student profile..." />}
      {errorMessage && <ErrorMessage message={errorMessage} onRetry={loadPrediction} />}

      {!isLoading && !errorMessage && result && (
        <div className="career-results">
          <section className="card">
            <h2 className="career-heading">Suggested Roles</h2>
            <ul className="career-list">
              {roles.map((role, index) => (
                <li key={index} className="career-item">
                  <strong>{role.title}</strong>
                  <p>{role.reason}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <h2 className="career-heading">Skill Gaps to Focus On</h2>
            <ul className="career-list">
              {gaps.map((gap, index) => (
                <li key={index} className="career-item">{gap}</li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </section>
  );
}

export default Career;
