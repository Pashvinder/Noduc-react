/*
 * Modal for Admin and User to bulk-import semester details & marks via CSV with template download.
 * Course concept: FileReader CSV parsing, preview validation, atomic batch persistence.
 */
import { useState, useRef } from 'react';
import { Download, Upload } from 'lucide-react';
import {
  buildSemestersTemplateCsv,
  downloadCsvFile,
  parseSemestersCsv,
} from '../../utils/csv.js';
import { importSemesterRecordsBatch } from '../../services/semesterService.js';
import Modal from '../Modal.jsx';
import Button from '../Button.jsx';

function SemesterImportModal({ isOpen, onClose, students = [], onImported }) {
  const [preview, setPreview] = useState(null);
  const [errorText, setErrorText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const fileRef = useRef(null);

  function resetAndClose() {
    setPreview(null);
    setErrorText('');
    if (fileRef.current) fileRef.current.value = '';
    onClose();
  }

  function handleDownloadTemplate() {
    const csv = buildSemestersTemplateCsv(students);
    downloadCsvFile('nodus-semesters-template.csv', csv);
  }

  function handleFileChange(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      try {
        const text = String(loadEvent.target.result || '');
        const parsed = parseSemestersCsv(text, students);
        if (parsed.entries.length === 0) {
          setPreview(null);
          setErrorText(
            parsed.unmatchedRolls.length > 0
              ? `No matching students found for Roll No(s): ${parsed.unmatchedRolls.join(', ')}`
              : 'No valid semester rows found in CSV.'
          );
          return;
        }
        setErrorText('');
        setPreview(parsed);
      } catch (err) {
        setPreview(null);
        setErrorText(err.message || 'Could not parse CSV file.');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  async function handleConfirmImport() {
    if (!preview || preview.entries.length === 0) return;
    setIsImporting(true);
    setErrorText('');
    try {
      const result = await importSemesterRecordsBatch(preview.entries, students);
      if (onImported) await onImported(result, preview);
      resetAndClose();
    } catch (err) {
      setErrorText(err.message || 'Semester import failed.');
    } finally {
      setIsImporting(false);
    }
  }

  const affectedStudents = preview
    ? new Set(preview.entries.map((e) => String(e.studentId))).size
    : 0;

  return (
    <Modal isOpen={isOpen} title="Import semester details (CSV)" onClose={resetAndClose}>
      <div className="portal-panel">
        <p className="student-portal-meta">
          Upload a CSV matching students by <strong>RollNo</strong> with columns:{' '}
          <code>RollNo, Semester, Code, Subject, Credits, Internal, External, Attendance</code>.
        </p>

        <div className="portal-actions-row">
          <Button type="button" variant="secondary" size="small" onClick={handleDownloadTemplate}>
            <Download size={15} />
            <span>Download template</span>
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            className="sr-only"
            aria-label="Choose semester CSV file"
            onChange={handleFileChange}
          />
          <Button
            type="button"
            variant="secondary"
            size="small"
            onClick={() => fileRef.current && fileRef.current.click()}
            disabled={isImporting}
          >
            <Upload size={15} />
            <span>Choose CSV file</span>
          </Button>
        </div>

        {errorText && (
          <div className="login-alert login-alert-error" role="alert">
            {errorText}
          </div>
        )}

        {preview && (
          <div className="alert-card alert-card-info" role="status">
            <div>
              <strong>Ready to import: </strong>
              <span className="tabular-nums">
                {preview.entries.length} semester record(s) ({preview.totalSubjects} subject rows) across {affectedStudents} student(s).
              </span>
              {preview.unmatchedRolls.length > 0 && (
                <p className="goal-note">
                  Skipped unknown Roll No(s): {preview.unmatchedRolls.join(', ')}
                </p>
              )}
              {preview.skippedRows > 0 && (
                <p className="goal-note">
                  Skipped {preview.skippedRows} incomplete row(s).
                </p>
              )}
            </div>
          </div>
        )}

        <div className="student-form-actions">
          <Button type="button" variant="secondary" onClick={resetAndClose} disabled={isImporting}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleConfirmImport}
            disabled={!preview || preview.entries.length === 0 || isImporting}
          >
            {isImporting ? 'Importing...' : 'Import semesters'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default SemesterImportModal;
