/*
 * Pagination controls for navigating paged student lists.
 * Course concept: Props, conditional disabled states, accessibility labels.
 */
import Button from './Button.jsx';
import '../styles/Pagination.css';

function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <Button
        variant="secondary"
        size="small"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Previous
      </Button>
      <span className="pagination-info">
        Page {currentPage} of {totalPages}
      </span>
      <Button
        variant="secondary"
        size="small"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next
      </Button>
    </nav>
  );
}

export default Pagination;
