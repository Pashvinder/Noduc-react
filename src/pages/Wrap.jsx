/*
 * Full-screen Nodus Wrapped page handling route validation, role isolation, data loading, and story playback.
 * Course concept: React Router params, async data fetching, role-based access guard.
 */
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStudents } from '../context/StudentContext.jsx';
import { getSemestersForStudent, getClassStats } from '../services/semesterService.js';
import { buildWrapSlides } from '../utils/wrapSlides.js';
import useWrapAudio from '../hooks/useWrapAudio.js';
import Loader from '../components/Loader.jsx';
import NotFound from './NotFound.jsx';
import WrapStage from '../components/wrap/WrapStage.jsx';
import WrapSlideView from '../components/wrap/WrapSlideView.jsx';

function WrapEmptyState({ title, message, onBack }) {
  return (
    <div className="wrap-backdrop">
      <section className="wrap-frame" role="region" aria-label="Nodus Wrapped">
        <div className="wrap-slide" style={{ padding: 'var(--space-5)', alignItems: 'flex-start' }}>
          <span className="wrap-kicker">Nodus Wrapped</span>
          <h1 className="wrap-headline">{title}</h1>
          <p className="wrap-sub">{message}</p>
          <button type="button" className="wrap-action-btn wrap-action-btn-primary" onClick={onBack}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back</span>
          </button>
        </div>
      </section>
    </div>
  );
}

function Wrap({ modeOverride = '' }) {
  const { id, sem } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { role, profile, isStudent, isLoading: authLoading } = useAuth();
  const { students, isLoading: studentLoading } = useStudents();
  const audio = useWrapAudio();

  const ownStudentId = profile ? profile.student_id : null;
  const targetStudent = useMemo(() => {
    if (isStudent) return students && students[0] ? students[0] : null;
    return (students || []).find((s) => String(s.id) === String(id)) || null;
  }, [isStudent, students, id]);

  const isJourney = modeOverride === 'journey' || sem === 'all';
  const semNum = Number(sem);
  const [records, setRecords] = useState([]);
  const [classStats, setClassStats] = useState(null);
  const [fetchedFor, setFetchedFor] = useState('');
  const [loadError, setLoadError] = useState('');

  const fetchKey = targetStudent ? `${targetStudent.id}:${isJourney ? 'all' : sem || 'latest'}` : '';

  useEffect(() => {
    if (!targetStudent || authLoading || studentLoading) return undefined;
    let active = true;
    async function load() {
      try {
        const sems = await getSemestersForStudent(targetStudent.id);
        let stats = null;
        if (!isJourney && Number.isInteger(semNum) && semNum >= 1) {
          stats = await getClassStats(semNum, targetStudent.id);
        }
        if (!active) return;
        setRecords(sems);
        setClassStats(stats);
        setLoadError('');
        setFetchedFor(fetchKey);
      } catch (err) {
        if (!active) return;
        setLoadError(err.message || 'Failed to load Wrapped.');
        setFetchedFor(fetchKey);
      }
    }
    load();
    return () => { active = false; };
  }, [targetStudent, authLoading, studentLoading, isJourney, semNum, fetchKey]);

  const handleExit = useCallback(() => {
    audio.stopMusic();
    if (location.state && location.state.from) {
      navigate(location.state.from);
    } else if (isStudent) {
      navigate('/me');
    } else if (targetStudent) {
      navigate(`/students/${targetStudent.id}`);
    } else {
      navigate('/dashboard');
    }
  }, [audio, location.state, navigate, isStudent, targetStudent]);

  const slides = useMemo(() => {
    if (!targetStudent || fetchedFor !== fetchKey) return [];
    if (!sem && !modeOverride) return [];
    return buildWrapSlides({
      student: targetStudent,
      records,
      mode: isJourney ? 'journey' : 'semester',
      sem: semNum,
      classStats,
    });
  }, [targetStudent, fetchedFor, fetchKey, sem, modeOverride, records, isJourney, semNum, classStats]);

  if (authLoading || studentLoading) return <Loader message="Loading Wrapped..." showLogo />;
  if (!role) return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search || ''}` }} />;
  if (isStudent && id && String(id) !== String(ownStudentId)) return <Navigate to="/me" replace />;
  if (isStudent && !targetStudent) {
    return <WrapEmptyState title="No student linked" message="Link your student profile to view Wrapped." onBack={handleExit} />;
  }
  if (!targetStudent) return <NotFound message="Student not found for Wrapped." />;
  if (fetchedFor !== fetchKey) return <Loader message="Building your story..." showLogo />;
  if (loadError) return <WrapEmptyState title="Could not load" message={loadError} onBack={handleExit} />;

  if (!sem && !modeOverride) {
    const latestSem = records.length > 0
      ? Math.max(...records.map((r) => Number(r.semester) || 1))
      : Math.max(1, Number(targetStudent.semester) || 1);
    return <Navigate to={`/wrapped/${targetStudent.id}/${latestSem}`} replace state={location.state} />;
  }

  const maxSem = Math.max(1, Number(targetStudent.semester) || 1);
  if (!isJourney && (!Number.isInteger(semNum) || semNum < 1 || semNum > maxSem)) {
    return <NotFound message="Semester wrapped not found." />;
  }

  if (slides.length === 0) {
    return <WrapEmptyState title="No data yet" message="Add semester records to unlock Wrapped." onBack={handleExit} />;
  }

  return (
    <WrapStage
      slides={slides}
      audio={audio}
      onExit={handleExit}
      renderSlide={(slide, stageProps) => <WrapSlideView slide={slide} stageProps={stageProps} />}
    />
  );
}

export default Wrap;
