/*
 * Students directory page with search, filter, sort, pagination, and Admin CRUD modals.
 * Course concept: useMemo, useCallback, Context API, Modal, role-based UI guards.
 */
import { useState, useMemo, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, LayoutGrid, List, RotateCcw, Pencil, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStudents } from '../context/StudentContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDebounce from '../hooks/useDebounce.js';
import { filterAndSortStudents } from '../utils/studentFilters.js';
import SearchBar from '../components/SearchBar.jsx';
import FilterBar from '../components/FilterBar.jsx';
import StudentCard from '../components/StudentCard.jsx';
import StudentForm from '../components/StudentForm.jsx';
import MoodTag from '../components/MoodTag.jsx';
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
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const debouncedSearch = useDebounce(searchText, 300);

  const filteredStudents = useMemo(
    () => filterAndSortStudents(students, { searchQuery: debouncedSearch, branch, semester, minCgpa, sortBy }),
    [students, debouncedSearch, branch, semester, minCgpa, sortBy]
  );

  const hasActiveFilters = Boolean(searchText.trim()) || branch !== 'ALL' || semester !== 'ALL' || minCgpa !== '0' || sortBy !== 'newest';

  useEffect(() => { setCurrentPage(1); }, [debouncedSearch, branch, semester, minCgpa, sortBy]);
  const handleEdit = useCallback((student) => { setEditingStudent(student); setIsFormOpen(true); }, []);
  const handleDelete = useCallback((student) => { setDeletingStudent(student); }, []);

  function clearFilters() {
    setSearchText('');
    setBranch('ALL');
    setSemester('ALL');
    setMinCgpa('0');
    setSortBy('newest');
  }

  async function handleFormSubmit(formData) {
    setIsSubmitting(true);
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
    } finally {
      setIsSubmitting(false);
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
  const showingFrom = filteredStudents.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + PAGE_SIZE, filteredStudents.length);

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1>Students</h1>
          <p className="students-subtitle tabular-nums">
            Showing {showingFrom}–{showingTo} of {filteredStudents.length} students
          </p>
        </div>
        {isAdmin && (
          <div className="students-toolbar">
            <CsvImportButton onImport={handleCsvImport} onError={(msg) => showToast(msg, 'error')} />
            <Button onClick={() => { setEditingStudent(null); setIsFormOpen(true); }}>
              <Plus size={18} />
              <span>Add Student</span>
            </Button>
          </div>
        )}
      </header>

      <div className="card students-controls">
        <div className="students-search-row">
          <div className="students-search-wrap">
            <SearchBar value={searchText} onChange={setSearchText} />
          </div>
          <div className="students-view-actions">
            {hasActiveFilters && (
              <Button variant="ghost" size="small" onClick={clearFilters}>
                <RotateCcw size={14} />
                <span>Clear filters</span>
              </Button>
            )}
            <div className="view-toggle" role="group" aria-label="View mode">
              <button
                type="button"
                className={viewMode === 'grid' ? 'view-toggle-btn view-toggle-active' : 'view-toggle-btn'}
                onClick={() => setViewMode('grid')}
                aria-label="Card view"
                aria-pressed={viewMode === 'grid'}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                className={viewMode === 'table' ? 'view-toggle-btn view-toggle-active' : 'view-toggle-btn'}
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                aria-pressed={viewMode === 'table'}
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>
        <FilterBar
          branch={branch}
          onBranchChange={setBranch}
          semester={semester}
          onSemesterChange={setSemester}
          minCgpa={minCgpa}
          onMinCgpaChange={setMinCgpa}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />
      </div>

      {isLoading && <Loader message="Loading students..." />}
      {errorMessage && <ErrorMessage message={errorMessage} onRetry={reloadStudents} />}
      {!isLoading && !errorMessage && pagedStudents.length === 0 && (
        <EmptyState
          title="No matching students"
          description={hasActiveFilters ? 'Try clearing your search or adjusting filters.' : 'No student records have been added yet.'}
        />
      )}

      {!isLoading && !errorMessage && pagedStudents.length > 0 && viewMode === 'grid' && (
        <div className="students-grid">
          {pagedStudents.map((student) => (
            <StudentCard key={student.id} student={student} isAdmin={isAdmin} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {!isLoading && !errorMessage && pagedStudents.length > 0 && viewMode === 'table' && (
        <div className="card students-table-wrap">
          <table className="students-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Roll No</th>
                <th>Branch</th>
                <th>Sem</th>
                <th className="text-right">CGPA</th>
                <th>Mood</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagedStudents.map((student) => (
                <tr key={student.id}>
                  <td>
                    <Link to={`/students/${student.id}`} className="table-student-link">
                      {student.name}
                    </Link>
                  </td>
                  <td className="tabular-nums table-muted">{student.rollNo}</td>
                  <td>{student.branch}</td>
                  <td className="tabular-nums">Sem {student.semester}</td>
                  <td className="text-right tabular-nums table-cgpa">{student.cgpa}</td>
                  <td><MoodTag mood={student.mood} /></td>
                  <td className="text-right">
                    <div className="table-actions">
                      <Link to={`/students/${student.id}`} className="table-view-link">
                        View
                      </Link>
                      {isAdmin && (
                        <>
                          <Button variant="ghost" size="small" onClick={() => handleEdit(student)} ariaLabel={`Edit ${student.name}`}>
                            <Pencil size={14} />
                          </Button>
                          <Button variant="ghost" size="small" onClick={() => handleDelete(student)} ariaLabel={`Delete ${student.name}`}>
                            <Trash2 size={14} />
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />

      <Modal isOpen={isFormOpen} title={editingStudent ? 'Edit Student' : 'Add Student'} onClose={() => { setIsFormOpen(false); setEditingStudent(null); }}>
        <StudentForm initialData={editingStudent} isSubmitting={isSubmitting} onSubmit={handleFormSubmit} onCancel={() => { setIsFormOpen(false); setEditingStudent(null); }} />
      </Modal>

      <Modal isOpen={Boolean(deletingStudent)} title="Delete Student" onClose={() => setDeletingStudent(null)}>
        <p className="delete-confirm-copy">
          Are you sure you want to delete <strong>{deletingStudent ? deletingStudent.name : ''}</strong>
          {deletingStudent?.rollNo ? ` (${deletingStudent.rollNo})` : ''}? This permanently removes the student record and cannot be undone.
        </p>
        <div className="student-form-actions">
          <Button variant="secondary" onClick={() => setDeletingStudent(null)}>Cancel</Button>
          <Button variant="danger" onClick={confirmDelete}>Delete Student</Button>
        </div>
      </Modal>
    </section>
  );
}

export default Students;
