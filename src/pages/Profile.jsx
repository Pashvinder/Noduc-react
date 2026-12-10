/*
 * Student profile detail page with dynamic :id param and Admin/User editing controls.
 * Course concept: React Router useParams, Tabs, calculated badges, role-gated editing.
 */
import { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Play, Pencil } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStudents } from '../context/StudentContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { calculateBadges } from '../utils/badges.js';
import Avatar from '../components/Avatar.jsx';
import Tabs from '../components/Tabs.jsx';
import SkillBar from '../components/SkillBar.jsx';
import Badge from '../components/Badge.jsx';
import Timeline from '../components/Timeline.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Button from '../components/Button.jsx';
import Modal from '../components/Modal.jsx';
import StudentForm from '../components/StudentForm.jsx';
import SkillsEditor from '../components/student/SkillsEditor.jsx';
import TimelineEditor from '../components/student/TimelineEditor.jsx';
import ProfileSemestersTab from '../components/student/ProfileSemestersTab.jsx';
import NotFound from './NotFound.jsx';
import '../styles/Profile.css';
import '../styles/StudentProfileEdit.css';

function Profile() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('skills');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { canManage } = useAuth();
  const { students, updateStudent } = useStudents();
  const { showToast } = useToast();

  const student = students.find((item) => String(item.id) === String(id));
  const [draftSkills, setDraftSkills] = useState([]);
  const [draftTimeline, setDraftTimeline] = useState([]);

  useEffect(() => {
    if (!student) return;
    setDraftSkills(Array.isArray(student.skills) ? student.skills : []);
    setDraftTimeline(Array.isArray(student.timeline) ? student.timeline : []);
  }, [student]);

  const sortedSkills = useMemo(() => {
    if (!student || !Array.isArray(student.skills)) return [];
    return [...student.skills].sort((a, b) => Number(b.level) - Number(a.level));
  }, [student]);

  if (!student) {
    return <NotFound message="Student profile not found." />;
  }

  async function handleSaveCredentials(formData) {
    setIsSaving(true);
    try {
      await updateStudent(student.id, formData);
      showToast('Student credentials updated');
      setIsEditOpen(false);
    } catch (err) {
      showToast(err.message || 'Save failed', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveSkills() {
    setIsSaving(true);
    try {
      await updateStudent(student.id, { skills: draftSkills });
      showToast('Skills saved');
    } catch (err) {
      showToast(err.message || 'Save failed', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveTimeline() {
    setIsSaving(true);
    try {
      await updateStudent(student.id, { timeline: draftTimeline });
      showToast('Timeline saved');
    } catch (err) {
      showToast(err.message || 'Save failed', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  const tabs = [
    { id: 'skills', label: 'Skills' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'badges', label: 'Badges' },
    { id: 'semesters', label: 'Semesters' },
  ];
  const badges = calculateBadges(student);

  return (
    <section className="page-section">
      <div className="profile-nav">
        <Link to="/students" className="profile-back-link"><ArrowLeft size={16} /><span>Back to Students</span></Link>
        <div className="portal-actions-row">
          {canManage && (
            <Button variant="secondary" size="small" onClick={() => setIsEditOpen(true)}>
              <Pencil size={15} />
              <span>Edit details</span>
            </Button>
          )}
          <Link to={`/wrapped/${student.id}`} state={{ from: `/students/${student.id}` }} className="profile-wrapped-link"><Play size={15} /><span>Wrapped</span></Link>
        </div>
      </div>

      <header className="card profile-header">
        <div className="profile-identity-wrap">
          <Avatar src={student.photo} name={student.name} size={56} />
          <div className="profile-identity">
            <h1>{student.name}</h1>
            <p className="profile-meta tabular-nums">{student.rollNo} · {student.branch} · Semester {student.semester}</p>
            <a href={`mailto:${student.email}`} className="profile-email">{student.email}</a>
          </div>
        </div>
        <div className="profile-stats">
          <div className="profile-stat-box"><span className="profile-stat-label">CGPA</span><strong className="profile-stat-value tabular-nums">{student.cgpa}</strong></div>
          <div className="profile-stat-box"><span className="profile-stat-label">Projects</span><strong className="profile-stat-value tabular-nums">{student.projects || 0}</strong></div>
          <div className="profile-stat-box"><span className="profile-stat-label">Internships</span><strong className="profile-stat-value tabular-nums">{student.internships || 0}</strong></div>
        </div>
      </header>

      <div className="card profile-tabs-card">
        <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="profile-tab-panel" role="tabpanel">
          {activeTab === 'skills' && (
            <div className="profile-skills-list">
              {sortedSkills.length === 0 ? (
                <EmptyState title="No skills yet" description="Add skills using the editor below." />
              ) : (
                sortedSkills.map((skill) => <SkillBar key={skill.name} name={skill.name} level={skill.level} />)
              )}
              {canManage && (
                <div className="portal-panel">
                  <div className="panel-header">
                    <h2>Manage skills</h2>
                    <Button variant="primary" size="small" onClick={handleSaveSkills} disabled={isSaving}>
                      {isSaving ? 'Saving...' : 'Save skills'}
                    </Button>
                  </div>
                  <SkillsEditor skills={draftSkills} onChange={setDraftSkills} />
                </div>
              )}
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="portal-panel">
              <Timeline entries={student.timeline} />
              {canManage && (
                <div className="portal-panel">
                  <div className="panel-header">
                    <h2>Manage timeline</h2>
                    <Button variant="primary" size="small" onClick={handleSaveTimeline} disabled={isSaving}>
                      {isSaving ? 'Saving...' : 'Save timeline'}
                    </Button>
                  </div>
                  <TimelineEditor entries={draftTimeline} onChange={setDraftTimeline} />
                </div>
              )}
            </div>
          )}

          {activeTab === 'badges' && (
            <div className="profile-badges-list">
              {badges.length === 0 ? (
                <EmptyState title="No badges yet" description="Earned from CGPA or hackathons." />
              ) : (
                badges.map((badge) => <Badge key={badge.id} label={badge.label} tone={badge.tone} />)
              )}
            </div>
          )}

          {activeTab === 'semesters' && (
            <ProfileSemestersTab studentId={student.id} student={student} allowEdit={canManage} />
          )}
        </div>
      </div>

      <Modal isOpen={isEditOpen} title="Edit student credentials" onClose={() => setIsEditOpen(false)}>
        <StudentForm
          initialData={student}
          isSubmitting={isSaving}
          onSubmit={handleSaveCredentials}
          onCancel={() => setIsEditOpen(false)}
        />
      </Modal>
    </section>
  );
}

export default Profile;
