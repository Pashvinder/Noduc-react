/*
 * Filter and sort controls for the Students list page.
 * Course concept: Prop drilling (passing filter state & handlers from parent), Select UI.
 */
import Select from './Select.jsx';
import '../styles/FilterBar.css';

const BRANCH_OPTIONS = [
  { value: 'ALL', label: 'All Branches' },
  { value: 'Pending', label: 'Pending' },
  { value: 'CSE', label: 'CSE' },
  { value: 'CSE-AIML', label: 'CSE-AIML' },
  { value: 'ECE', label: 'ECE' },
  { value: 'IT', label: 'IT' },
  { value: 'ME', label: 'ME' },
];

const SEMESTER_OPTIONS = [
  { value: 'ALL', label: 'All Semesters' },
  { value: '1', label: 'Semester 1' },
  { value: '2', label: 'Semester 2' },
  { value: '3', label: 'Semester 3' },
  { value: '4', label: 'Semester 4' },
  { value: '5', label: 'Semester 5' },
  { value: '6', label: 'Semester 6' },
  { value: '7', label: 'Semester 7' },
  { value: '8', label: 'Semester 8' },
];

const CGPA_OPTIONS = [
  { value: '0', label: 'Any CGPA' },
  { value: '7', label: 'CGPA >= 7.0' },
  { value: '8', label: 'CGPA >= 8.0' },
  { value: '9', label: 'CGPA >= 9.0' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Date Added (Newest)' },
  { value: 'cgpa-desc', label: 'CGPA (High to Low)' },
  { value: 'cgpa-asc', label: 'CGPA (Low to High)' },
  { value: 'name-asc', label: 'Name (A to Z)' },
];

function FilterBar({
  branch,
  onBranchChange,
  semester,
  onSemesterChange,
  minCgpa,
  onMinCgpaChange,
  sortBy,
  onSortChange,
}) {
  return (
    <div className="filter-bar">
      <Select
        id="filter-branch"
        label="Branch"
        value={branch}
        onChange={(event) => onBranchChange(event.target.value)}
        options={BRANCH_OPTIONS}
      />
      <Select
        id="filter-semester"
        label="Semester"
        value={semester}
        onChange={(event) => onSemesterChange(event.target.value)}
        options={SEMESTER_OPTIONS}
      />
      <Select
        id="filter-cgpa"
        label="Minimum CGPA"
        value={minCgpa}
        onChange={(event) => onMinCgpaChange(event.target.value)}
        options={CGPA_OPTIONS}
      />
      <Select
        id="filter-sort"
        label="Sort By"
        value={sortBy}
        onChange={(event) => onSortChange(event.target.value)}
        options={SORT_OPTIONS}
      />
    </div>
  );
}

export default FilterBar;
