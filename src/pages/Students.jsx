/*
 * Students directory page with debounced search, filters, sorting, and pagination.
 * Course concept: useState, useMemo, useDebounce, Grid layout, conditional rendering.
 */
import { useState, useMemo, useEffect } from 'react';
import sampleStudents from '../utils/sampleStudents.js';
import useDebounce from '../hooks/useDebounce.js';
import SearchBar from '../components/SearchBar.jsx';
import FilterBar from '../components/FilterBar.jsx';
import StudentCard from '../components/StudentCard.jsx';
import Pagination from '../components/Pagination.jsx';
import EmptyState from '../components/EmptyState.jsx';
import '../styles/Students.css';

const PAGE_SIZE = 9;

function Students() {
  const [searchText, setSearchText] = useState('');
  const [branch, setBranch] = useState('ALL');
  const [semester, setSemester] = useState('ALL');
  const [minCgpa, setMinCgpa] = useState('0');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  const debouncedSearch = useDebounce(searchText, 300);

  const filteredStudents = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    const minScore = Number(minCgpa);

    const list = sampleStudents.filter((student) => {
      if (query) {
        const matchesName = student.name.toLowerCase().includes(query);
        const matchesRoll = student.rollNo.toLowerCase().includes(query);
        if (!matchesName && !matchesRoll) {
          return false;
        }
      }
      if (branch !== 'ALL' && student.branch !== branch) {
        return false;
      }
      if (semester !== 'ALL' && String(student.semester) !== semester) {
        return false;
      }
      if (Number(student.cgpa) < minScore) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'cgpa-desc') {
        return Number(b.cgpa) - Number(a.cgpa);
      }
      if (sortBy === 'cgpa-asc') {
        return Number(a.cgpa) - Number(b.cgpa);
      }
      if (sortBy === 'name-asc') {
        return a.name.localeCompare(b.name);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return sorted;
  }, [debouncedSearch, branch, semester, minCgpa, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, branch, semester, minCgpa, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pagedStudents = filteredStudents.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <section className="page-section">
      <header className="page-header">
        <h1>Students ({filteredStudents.length})</h1>
      </header>

      <div className="students-controls">
        <SearchBar value={searchText} onChange={setSearchText} />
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

      {pagedStudents.length === 0 ? (
        <EmptyState
          title="No matching students"
          description="Try clearing your search or adjusting the filters."
        />
      ) : (
        <div className="students-grid">
          {pagedStudents.map((student) => (
            <StudentCard key={student.id} student={student} />
          ))}
        </div>
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </section>
  );
}

export default Students;
