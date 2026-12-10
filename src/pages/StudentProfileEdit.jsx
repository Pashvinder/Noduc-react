/*
 * Student self-profile page allowing updates to photo and password only;
 * academic details, skills, and timeline are read-only (managed by Admin / User).
 * Course concept: Least-privilege form editing, read-only academic metadata, composition.
 */
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStudents } from '../context/StudentContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import PhotoUploadField from '../components/PhotoUploadField.jsx';
import Button from '../components/Button.jsx';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import SkillBar from '../components/SkillBar.jsx';
import Timeline from '../components/Timeline.jsx';
import EmptyState from '../components/EmptyState.jsx';
import PasswordChangeCard from '../components/student/PasswordChangeCard.jsx';
import { UnlinkedStudentNotice } from '../components/student/AlertsStrip.jsx';
import '../styles/StudentProfileEdit.css';

function StudentProfileEdit() {
  const { updateMyAvatar } = useAuth();
  const { students, isLoading, errorMessage, updateStudent, reloadStudents } = useStudents();
  const { showToast } = useToast();
  const student = students && students[0] ? students[0] : null;

  const [photo, setPhoto] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!student) return;
    setPhoto(student.photo || '');
  }, [student]);

  if (isLoading) return <Loader message="Loading profile..." />;
  if (errorMessage) return <ErrorMessage message={errorMessage} onRetry={reloadStudents} />;
  if (!student) return <UnlinkedStudentNotice />;

  async function handleSavePhoto() {
    setIsSaving(true);
    try {
      await updateStudent(student.id, { photo });
      await updateMyAvatar(photo);
      showToast('Profile picture saved');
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
  const skills = Array.isArray(student.skills)
    ? [...student.skills].sort((a, b) => Number(b.level) - Number(a.level))
    : [];

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1>My Profile</h1>
          <p className="student-portal-meta">Update your profile picture and password. Academic records are view-only.</p>
        </div>
        <Button variant="primary" size="small" onClick={handleSavePhoto} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save photo'}
        </Button>
      </header>

      <section className="card portal-panel">
        <div className="panel-header">
          <h2>Profile picture</h2>
          <Button variant="secondary" size="small" onClick={handleSavePhoto} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save photo'}
          </Button>
        </div>
        <PhotoUploadField
          label="Profile picture"
          photo={photo}
          name={student.name}
          onChange={setPhoto}
          disabled={isSaving}
          helperText="PNG, JPEG, or WebP (max 1 MB)"
        />
      </section>

      <section className="card portal-panel">
        <div className="panel-header">
          <h2>Academic details</h2>
          <span className="goal-note">Managed by Admin / User</span>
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
        <div className="panel-header">
          <h2>Skills</h2>
          <span className="goal-note">Managed by Admin / User</span>
        </div>
        {skills.length === 0 ? (
          <EmptyState title="No skills yet" description="Skills added by Admin or User will appear here." />
        ) : (
          skills.map((skill) => <SkillBar key={skill.name} name={skill.name} level={skill.level} />)
        )}
      </section>

      <section className="card portal-panel">
        <div className="panel-header">
          <h2>Timeline</h2>
          <span className="goal-note">Managed by Admin / User</span>
        </div>
        <Timeline entries={student.timeline} />
      </section>

      <PasswordChangeCard />
    </section>
  );
}

export default StudentProfileEdit;
