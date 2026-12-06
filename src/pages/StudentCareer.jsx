/*
 * Student self-only Career Path Predictor page using Groq API without student picker.
 * Course concept: Student-scoped async API calls, loading/error/retry states.
 */
import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { useStudents } from '../context/StudentContext.jsx';
import { predictCareer } from '../services/groq.js';
import Button from '../components/Button.jsx';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { UnlinkedStudentNotice } from '../components/student/AlertsStrip.jsx';
import '../styles/Career.css';

function StudentCareer() {
  const { students, isLoading: studentLoading, errorMessage: studentError, reloadStudents } = useStudents();
  const student = students && students[0] ? students[0] : null;
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const loadPrediction = useCallback(async () => {
    if (!student) return;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const data = await predictCareer(student);
      setResult(data);
    } catch (error) {
      setErrorMessage(error.message || 'Prediction failed');
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  }, [student]);

  useEffect(() => {
    loadPrediction();
  }, [loadPrediction]);

  if (studentLoading) return <Loader message="Loading profile..." />;
  if (studentError) return <ErrorMessage message={studentError} onRetry={reloadStudents} />;
  if (!student) return <UnlinkedStudentNotice />;

  const roles = result && Array.isArray(result.roles) ? result.roles : [];
  const gaps = result && Array.isArray(result.skillGaps) ? result.skillGaps : [];
  const topSkills = Array.isArray(student.skills) ? student.skills.slice(0, 4).map((s) => s.name) : [];

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1>My Career</h1>
          <p className="career-subtitle">Role suggestions and skill gaps for your profile</p>
        </div>
        <Button variant="secondary" size="small" onClick={loadPrediction} disabled={isLoading}>
          <RefreshCw size={15} />
          <span>{isLoading ? 'Analyzing...' : 'Refresh Analysis'}</span>
        </Button>
      </header>

      <div className="card career-student-summary">
        <span className="tabular-nums">
          <strong>{student.branch}</strong> · Sem {student.semester} · CGPA {student.cgpa}
        </span>
        {topSkills.length > 0 && (
          <span className="career-skills-preview">Skills: {topSkills.join(', ')}</span>
        )}
      </div>

      {isLoading && <Loader message="Analyzing your profile..." />}
      {errorMessage && <ErrorMessage message={errorMessage} onRetry={loadPrediction} />}

      {!isLoading && !errorMessage && result && (
        <div className="career-results">
          <section className="card">
            <h2 className="career-heading">Suggested Roles</h2>
            <ul className="career-list">
              {roles.map((r, index) => (
                <li key={index} className="career-item">
                  <strong>{r.title}</strong>
                  <p>{r.reason}</p>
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

export default StudentCareer;
