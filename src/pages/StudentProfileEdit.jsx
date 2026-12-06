/*
 * Student self-profile page allowing edits to photo, skills, timeline, and password.
 * Course concept: Least-privilege form editing, read-only academic metadata, composition.
 */
import { useState, useEffect } from 'react';
import { useStudents } from '../context/StudentContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import PhotoUploadField from '../components/PhotoUploadField.jsx';
import Button from '../components/Button.jsx';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import SkillsEditor from '../components/student/SkillsEditor.jsx';
import TimelineEditor from '../components/student/TimelineEditor.jsx';
import PasswordChangeCard from '../components/student/PasswordChangeCard.jsx';
import { UnlinkedStudentNotice } from '../components/student/AlertsStrip.jsx';
import '../styles/StudentProfileEdit.css';

function StudentProfileEdit() {
  const { students, isLoading, errorMessage, updateStudent, reloadStudents } = useStudents();
  const { showToast } = useToast();
  const student = students && students[0] ? students[0] : null;

  const [photo, setPhoto] = useState('');
  const [skills, setSkills] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!student) return;
    setPhoto(student.photo || '');
    setSkills(Array.isArray(student.skills) ? student.skills : []);
    setTimeline(Array.isArray(student.timeline) ? student.timeline : []);
  }, [student]);

  if (isLoading) return <Loader message="Loading profile..." />;
  if (errorMessage) return <ErrorMessage message={errorMessage} onRetry={reloadStudents} />;
  if (!student) return <UnlinkedStudentNotice />;

  async function handleSaveProfile() {
    setIsSaving(true);
    try {
      await updateStudent(student.id, { photo, skills, timeline });
      showToast('Profile saved');
    } catch (err) {
      showToast(err.message || 'Save failed', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  const readOnlyFields = [
    ['Name', student.name],
    ['Roll no.', student.rollNo],
    ['Email', student.email],
    ['Department', student.branch],
    ['Semester', student.semester],
    ['CGPA', student.cgpa],
    ['Projects', student.projects || 0],
    ['Internships', student.internships || 0],
  ];

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1>My Profile</h1>
          <p className="student-portal-meta">Edit your photo, skills, timeline, and password</p>
        </div>
        <Button variant="primary" size="small" onClick={handleSaveProfile} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save profile'}
        </Button>
      </header>

      <section className="card portal-panel">
        <div className="panel-header">
          <h2>Academic details</h2>
          <span className="goal-note">Ask admin to change</span>
        </div>
        <div className="readonly-grid">
          {readOnlyFields.map(([label, val]) => (
            <div key={label} className="readonly-item">
              <span className="readonly-label">{label}</span>
              <strong className="tabular-nums">{val}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="card portal-panel">
        <h2>Photo</h2>
        <PhotoUploadField photo={photo} name={student.name} onChange={setPhoto} disabled={isSaving} />
      </section>

      <section className="card portal-panel">
        <h2>Skills</h2>
        <SkillsEditor skills={skills} onChange={setSkills} />
      </section>

      <section className="card portal-panel">
        <h2>Timeline</h2>
        <TimelineEditor entries={timeline} onChange={setTimeline} />
      </section>

      <PasswordChangeCard />
    </section>
  );
}

export default StudentProfileEdit;
