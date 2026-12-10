/*
 * Admin-only CSV import button using a hidden file input via useRef.
 * Course concept: useRef for hidden file input, DOM file events, async import.
 */
import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { parseStudentsCsv } from '../utils/csv.js';
import Button from './Button.jsx';

function CsvImportButton({ onImport, onError, label = 'Import CSV' }) {
  const fileInputRef = useRef(null);

  function handleFileChange(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = async (loadEvent) => {
      try {
        const text = String(loadEvent.target.result || '');
        const parsed = parseStudentsCsv(text);
        if (parsed.length === 0) {
          onError('No valid student rows found in CSV.');
          return;
        }
        await onImport(parsed);
      } catch (error) {
        onError(error.message || 'Failed to parse CSV file.');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="sr-only"
        aria-label="Import students CSV file"
        onChange={handleFileChange}
      />
      <Button
        variant="secondary"
        onClick={() => fileInputRef.current && fileInputRef.current.click()}
      >
        <Upload size={16} />
        <span>{label}</span>
      </Button>
    </>
  );
}

export default CsvImportButton;
