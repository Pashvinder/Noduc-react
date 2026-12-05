/*
 * Students directory page with search, filter, sort, pagination, and Admin CRUD modals.
 * Course concept: useMemo, useCallback, Context API, Modal, role-based UI guards.
 */
import { useState, useMemo, useEffect, useCallback } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStudents } from '../context/StudentContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDebounce from '../hooks/useDebounce.js';
import SearchBar from '../components/SearchBar.jsx';
import FilterBar from '../components/FilterBar.jsx';
import StudentCard from '../components/StudentCard.jsx';
import StudentForm from '../components/StudentForm.jsx';
import Pagination from '../components/Pagination.jsx';
import Modal from '../components/Modal.jsx';
import Button from '../components/Button.jsx';
import CsvImportButton from '../components/CsvImportButton.jsx';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import '../styles/Students.css';

const PAGE_SIZE = 9;

function Students() {
  const { isAdmin } = useAuth();
  const { students, isLoading, errorMessage, addStudent, updateStudent, deleteStudent, reloadStudents } = useStudents();
  const { showToast } = useToast();

  const [searchText, setSearchText] = useState('');
  const [branch, setBranch] = useState('ALL');
  const [semester, setSemester] = useState('ALL');
  const [minCgpa, setMinCgpa] = useState('0');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);

  const debouncedSearch = useDebounce(searchText, 300);

  const filteredStudents = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    const minScore = Number(minCgpa);

    const list = students.filter((student) => {
      if (query) {
        const matchesName = student.name.toLowerCase().includes(query);
        const matchesRoll = student.rollNo.toLowerCase().includes(query);
        if (!matchesName && !matchesRoll) {
          return false;
        }
      }
      if (branch !== 'ALL' && student.branch !== branch) return false;
      if (semester !== 'ALL' && String(student.semester) !== semester) return false;
      if (Number(student.cgpa) < minScore) return false;
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'cgpa-desc') return Number(b.cgpa) - Number(a.cgpa);
      if (sortBy === 'cgpa-asc') return Number(a.cgpa) - Number(b.cgpa);
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    return sorted;
  }, [students, debouncedSearch, branch, semester, minCgpa, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, branch, semester, minCgpa, sortBy]);

  const handleEdit = useCallback((student) => {
    setEditingStudent(student);
    setIsFormOpen(true);
  }, []);

  const handleDelete = useCallback((student) => {
    setDeletingStudent(student);
  }, []);

  async function handleFormSubmit(formData) {
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, formData);
        showToast('Student updated.');
      } else {
        await addStudent(formData);
        showToast('Student added.');
      }
      setIsFormOpen(false);
      setEditingStudent(null);
    } catch (error) {
      showToast(error.message || 'Failed to save student.', 'error');
    }
  }

  async function confirmDelete() {
    if (!deletingStudent) return;
    try {
      await deleteStudent(deletingStudent.id);
      showToast('Student deleted.');
      setDeletingStudent(null);
    } catch (error) {
      showToast(error.message || 'Failed to delete student.', 'error');
    }
  }

  async function handleCsvImport(parsedRows) {
    try {
      for (let i = 0; i < parsedRows.length; i += 1) {
        await addStudent(parsedRows[i]);
      }
      showToast(`Imported ${parsedRows.length} students.`);
    } catch (error) {
      showToast(error.message || 'CSV import failed.', 'error');
    }
  }

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pagedStudents = filteredStudents.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <section className="page-section">
      <header className="page-header">
        <h1>Students ({filteredStudents.length})</h1>
        {isAdmin && (
          <div className="students-toolbar">
            <CsvImportButton
              onImport={handleCsvImport}
              onError={(msg) => showToast(msg, 'error')}
            />
            <Button onClick={() => { setEditingStudent(null); setIsFormOpen(true); }}>
              <Plus size={18} />
              <span>Add Student</span>
            </Button>
          </div>
        )}
      </header>

      <div className="students-controls">
        <SearchBar value={searchText} onChange={setSearchText} />
        <FilterBar branch={branch} onBranchChange={setBranch} semester={semester} onSemesterChange={setSemester} minCgpa={minCgpa} onMinCgpaChange={setMinCgpa} sortBy={sortBy} onSortChange={setSortBy} />
      </div>

      {isLoading && <Loader message="Loading students..." />}
      {errorMessage && <ErrorMessage message={errorMessage} onRetry={reloadStudents} />}
      {!isLoading && !errorMessage && pagedStudents.length === 0 && (
        <EmptyState title="No matching students" description="Try clearing your search or adjusting filters." />
      )}
      {!isLoading && !errorMessage && pagedStudents.length > 0 && (
        <div className="students-grid">
          {pagedStudents.map((student) => (
            <StudentCard key={student.id} student={student} isAdmin={isAdmin} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />

      <Modal isOpen={isFormOpen} title={editingStudent ? 'Edit Student' : 'Add Student'} onClose={() => { setIsFormOpen(false); setEditingStudent(null); }}>
        <StudentForm initialData={editingStudent} onSubmit={handleFormSubmit} onCancel={() => { setIsFormOpen(false); setEditingStudent(null); }} />
      </Modal>

      <Modal isOpen={Boolean(deletingStudent)} title="Confirm Delete" onClose={() => setDeletingStudent(null)}>
        <p>Are you sure you want to delete {deletingStudent ? deletingStudent.name : ''}?</p>
        <div className="student-form-actions">
          <Button variant="secondary" onClick={() => setDeletingStudent(null)}>Cancel</Button>
          <Button variant="danger" onClick={confirmDelete}>Delete</Button>
        </div>
      </Modal>
    </section>
  );
}

export default Students;
