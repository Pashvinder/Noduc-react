/*
 * Admin and User semester marks & attendance editor with live SGPA/CGPA update and template prefill.
 * Course concept: Dynamic form arrays, derived SGPA calculation, upsert/delete persistence.
 */
import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { INTERNAL_MAX, EXTERNAL_MAX } from '../../utils/gradeScale.js';
import { calculateSgpa } from '../../utils/semesterStats.js';
import { SEMESTER_SUBJECT_TEMPLATES } from '../../utils/starterSemesters.js';
import { upsertSemesterRecord, deleteSemesterRecord } from '../../services/semesterService.js';
import Button from '../Button.jsx';
import '../../styles/SemesterEditor.css';

const EMPTY_SUBJ = { code: '', name: '', credits: 4, internal: 30, external: '', attendance: 85 };

function buildTemplateRows(sem) {
  const tpl = SEMESTER_SUBJECT_TEMPLATES[Number(sem)];
  if (!Array.isArray(tpl) || tpl.length === 0) return [{ ...EMPTY_SUBJ }];
  return tpl.map(([code, name, credits]) => ({
    code,
    name,
    credits,
    internal: 0,
    external: '',
    attendance: 85,
  }));
}

function SemesterEditor({
  studentId,
  records = [],
  selectedSemester = null,
  onSemesterChange = null,
  onSaved,
  onDeleted = null,
  editorRef = null,
}) {
  const [internalSemester, setInternalSemester] = useState(selectedSemester || 1);
  const semester = selectedSemester ?? internalSemester;
  const [attendance, setAttendance] = useState('');
  const [rows, setRows] = useState([{ ...EMPTY_SUBJ }]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const existingRecord = records.find((r) => Number(r.semester) === Number(semester)) || null;

  useEffect(() => {
    const match = records.find((r) => Number(r.semester) === Number(semester));
    if (match) {
      setAttendance(match.attendance !== null && match.attendance !== undefined ? String(match.attendance) : '');
      const subs = Array.isArray(match.subjects) && match.subjects.length > 0 ? match.subjects : [EMPTY_SUBJ];
      setRows(subs.map((s) => ({ ...s, external: s.external === null || s.external === undefined ? '' : String(s.external) })));
    } else {
      setAttendance('');
      setRows(buildTemplateRows(semester));
    }
  }, [semester, records]);

  function handleSelectSemester(nextSem) {
    setInternalSemester(nextSem);
    if (onSemesterChange) onSemesterChange(nextSem);
  }

  function updateRow(idx, field, val) {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: val } : r)));
  }

  function handleAddRow() {
    setRows((prev) => [...prev, { ...EMPTY_SUBJ }]);
  }

  function handleRemoveRow(idx) {
    setRows((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)));
  }

  const parsedSubjects = rows.map((r) => ({
    code: String(r.code || '').trim(),
    name: String(r.name || '').trim(),
    credits: Number(r.credits) || 0,
    internal: Math.max(0, Math.min(INTERNAL_MAX, Number(r.internal) || 0)),
    external: r.external === '' || r.external === null ? null : Math.max(0, Math.min(EXTERNAL_MAX, Number(r.external) || 0)),
    attendance: Math.max(0, Math.min(100, Number(r.attendance) || 0)),
  }));
  const previewSgpa = calculateSgpa(parsedSubjects);

  async function handleSave(event) {
    event.preventDefault();
    if (parsedSubjects.some((s) => !s.code || !s.name)) {
      setError('Code and subject name required');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const res = await upsertSemesterRecord({ studentId, semester, attendance, subjects: parsedSubjects });
      if (onSaved) onSaved(res);
    } catch (err) {
      setError(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteSemester() {
    if (!existingRecord) return;
    setError('');
    setDeleting(true);
    try {
      const res = await deleteSemesterRecord(studentId, semester);
      if (onDeleted) onDeleted(res, semester);
    } catch (err) {
      setError(err.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <form ref={editorRef} onSubmit={handleSave} className="card portal-panel">
      <div className="panel-header">
        <h2>{existingRecord ? `Edit semester ${semester} record` : `Add semester ${semester} record`}</h2>
        <span className="goal-note tabular-nums">Preview SGPA: <strong>{previewSgpa ?? 'Pending'}</strong></span>
      </div>
      {error && <div className="login-alert login-alert-error" role="alert">{error}</div>}

      <div className="sem-editor-top">
        <label className="sem-editor-field">
          <span className="sem-editor-label">Semester</span>
          <select className="sem-editor-input" value={semester} onChange={(e) => handleSelectSemester(Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>Sem {n}</option>)}
          </select>
        </label>
        <label className="sem-editor-field">
          <span className="sem-editor-label">Attendance %</span>
          <input className="sem-editor-input" type="number" min="0" max="100" value={attendance} onChange={(e) => setAttendance(e.target.value)} placeholder="Auto" />
        </label>
        <Button type="button" variant="secondary" size="small" onClick={handleAddRow}>
          <Plus size={15} /><span>Add subject</span>
        </Button>
        <Button type="submit" variant="primary" size="small" disabled={saving || deleting}>
          {saving ? 'Saving...' : 'Save semester'}
        </Button>
        {existingRecord && (
          <Button type="button" variant="danger" size="small" onClick={handleDeleteSemester} disabled={saving || deleting}>
            {deleting ? 'Removing...' : 'Delete sem'}
          </Button>
        )}
      </div>

      <div className="sem-editor-rows">
        {rows.map((row, idx) => (
          <div key={idx} className="sem-editor-row">
            <label className="sem-editor-field"><span className="sem-editor-label">Code</span><input className="sem-editor-input" value={row.code} onChange={(e) => updateRow(idx, 'code', e.target.value)} placeholder="25CSE0202" /></label>
            <label className="sem-editor-field"><span className="sem-editor-label">Subject</span><input className="sem-editor-input" value={row.name} onChange={(e) => updateRow(idx, 'name', e.target.value)} placeholder="Subject name" /></label>
            <label className="sem-editor-field"><span className="sem-editor-label">Cr</span><input className="sem-editor-input" type="number" min="1" max="10" value={row.credits} onChange={(e) => updateRow(idx, 'credits', e.target.value)} /></label>
            <label className="sem-editor-field"><span className="sem-editor-label">Int (40)</span><input className="sem-editor-input" type="number" min="0" max="40" value={row.internal} onChange={(e) => updateRow(idx, 'internal', e.target.value)} /></label>
            <label className="sem-editor-field"><span className="sem-editor-label">Ext (60)</span><input className="sem-editor-input" type="number" min="0" max="60" value={row.external} onChange={(e) => updateRow(idx, 'external', e.target.value)} placeholder="Pending" /></label>
            <label className="sem-editor-field"><span className="sem-editor-label">Att %</span><input className="sem-editor-input" type="number" min="0" max="100" value={row.attendance} onChange={(e) => updateRow(idx, 'attendance', e.target.value)} /></label>
            <Button type="button" variant="ghost" size="small" onClick={() => handleRemoveRow(idx)} ariaLabel="Remove subject"><Trash2 size={15} /></Button>
          </div>
        ))}
      </div>
    </form>
  );
}

export default SemesterEditor;
