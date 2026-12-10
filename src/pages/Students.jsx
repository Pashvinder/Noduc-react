/*
 * Students directory page with search, filter, sort, quick-view popup, and Admin/User management.
 * Course concept: useMemo, useCallback, Context API, Modal, role-based UI guards.
 */
import { useState, useMemo, useCallback } from 'react';
import { Plus, RotateCcw, FileSpreadsheet } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useStudents } from '../context/StudentContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDebounce from '../hooks/useDebounce.js';
import { filterAndSortStudents } from '../utils/studentFilters.js';
import SearchBar from '../components/SearchBar.jsx';
import FilterBar from '../components/FilterBar.jsx';
import StudentsTable from '../components/StudentsTable.jsx';
import StudentQuickView from '../components/StudentQuickView.jsx';
import StudentModals from '../components/StudentModals.jsx';
import SemesterImportModal from '../components/admin/SemesterImportModal.jsx';
import Pagination from '../components/Pagination.jsx';
import Button from '../components/Button.jsx';
import CsvImportButton from '../components/CsvImportButton.jsx';
import Loader from '../components/Loader.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';
import '../styles/Students.css';

const PAGE_SIZE = 9;

function Students() {
  const { canManage } = useAuth();
  const { students, isLoading, errorMessage, addStudent, updateStudent, deleteStudent, reloadStudents } = useStudents();
  const { showToast } = useToast();

  const [searchText, setSearchText] = useState('');
  const [branch, setBranch] = useState('ALL');
  const [semester, setSemester] = useState('ALL');
  const [minCgpa, setMinCgpa] = useState('0');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSemImportOpen, setIsSemImportOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [viewingStudent, setViewingStudent] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const debouncedSearch = useDebounce(searchText, 300);

  const filteredStudents = useMemo(
    () => filterAndSortStudents(students, { searchQuery: debouncedSearch, branch, semester, minCgpa, sortBy }),
    [students, debouncedSearch, branch, semester, minCgpa, sortBy]
  );

  const hasActiveFilters = Boolean(searchText.trim()) || branch !== 'ALL' || semester !== 'ALL' || minCgpa !== '0' || sortBy !== 'newest';
  const handleView = useCallback((student) => { setViewingStudent(student); }, []);
  const handleEdit = useCallback((student) => { setEditingStudent(student); setIsFormOpen(true); }, []);
  const handleDelete = useCallback((student) => { setDeletingStudent(student); }, []);
  const closeForm = () => { setIsFormOpen(false); setEditingStudent(null); };
  const updateFilter = (setter) => (value) => { setter(value); setCurrentPage(1); };

  function clearFilters() {
    setSearchText(''); setBranch('ALL'); setSemester('ALL'); setMinCgpa('0'); setSortBy('newest'); setCurrentPage(1);
  }

  async function handleFormSubmit(formData) {
    setIsSubmitting(true);
    try {
      if (editingStudent) { await updateStudent(editingStudent.id, formData); showToast('Saved'); }
      else { await addStudent(formData); showToast('Student added'); }
      closeForm();
    } catch (error) {
      showToast(error.message || 'Save failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function confirmDelete() {
    if (!deletingStudent) return;
    try {
      await deleteStudent(deletingStudent.id);
      showToast('Deleted');
      setDeletingStudent(null);
    } catch (error) {
      showToast(error.message || 'Delete failed', 'error');
    }
  }

  async function handleCsvImport(parsedRows) {
    try {
      for (let i = 0; i < parsedRows.length; i += 1) await addStudent(parsedRows[i]);
      showToast(`Imported ${parsedRows.length} students`);
    } catch (error) {
      showToast(error.message || 'Import failed', 'error');
    }
  }

  async function handleSemestersImported(result) {
    await reloadStudents();
    showToast(`Imported ${result.importedCount} semester(s) for ${result.studentCount} student(s)`);
  }

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pagedStudents = filteredStudents.slice(startIndex, startIndex + PAGE_SIZE);
  const showingFrom = filteredStudents.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + PAGE_SIZE, filteredStudents.length);

  return (
    <section className="page-section">
      <header className="page-header">
        <div>
          <h1>Students</h1>
          <p className="students-subtitle tabular-nums">Showing {showingFrom}–{showingTo} of {filteredStudents.length}</p>
        </div>
        {canManage && (
          <div className="students-toolbar">
            <CsvImportButton label="Import Students" onImport={handleCsvImport} onError={(msg) => showToast(msg, 'error')} />
            <Button variant="secondary" onClick={() => setIsSemImportOpen(true)}>
              <FileSpreadsheet size={16} />
              <span>Import Semesters</span>
            </Button>
            <Button onClick={() => { setEditingStudent(null); setIsFormOpen(true); }}><Plus size={18} /><span>Add student</span></Button>
          </div>
        )}
      </header>
      <div className="card students-controls">
        <div className="students-search-row">
          <div className="students-search-wrap"><SearchBar value={searchText} onChange={updateFilter(setSearchText)} /></div>
          {hasActiveFilters && <Button variant="ghost" size="small" onClick={clearFilters}><RotateCcw size={14} /><span>Clear</span></Button>}
        </div>
        <FilterBar
          branch={branch} onBranchChange={updateFilter(setBranch)} semester={semester} onSemesterChange={updateFilter(setSemester)}
          minCgpa={minCgpa} onMinCgpaChange={updateFilter(setMinCgpa)} sortBy={sortBy} onSortChange={updateFilter(setSortBy)}
        />
      </div>
      {isLoading && <Loader message="Loading students..." />}
      {errorMessage && <ErrorMessage message={errorMessage} onRetry={reloadStudents} />}
      {!isLoading && !errorMessage && pagedStudents.length === 0 && (
        <EmptyState title="No students yet" description={hasActiveFilters ? 'Try clearing filters.' : 'Add a student to begin.'} />
      )}
      {!isLoading && !errorMessage && pagedStudents.length > 0 && (
        <StudentsTable students={pagedStudents} canEdit={canManage} onView={handleView} onEdit={handleEdit} onDelete={handleDelete} />
      )}
      <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={setCurrentPage} />
      <StudentQuickView student={viewingStudent} onClose={() => setViewingStudent(null)} />
      <StudentModals
        isFormOpen={isFormOpen} editingStudent={editingStudent} isSubmitting={isSubmitting} onFormClose={closeForm}
        onFormSubmit={handleFormSubmit} deletingStudent={deletingStudent} onDeleteClose={() => setDeletingStudent(null)}
        onDeleteConfirm={confirmDelete}
      />
      <SemesterImportModal
        isOpen={isSemImportOpen}
        onClose={() => setIsSemImportOpen(false)}
        students={students}
        onImported={handleSemestersImported}
      />
    </section>
  );
}

export default Students;
