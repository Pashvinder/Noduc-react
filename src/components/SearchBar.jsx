/*
 * Search bar component with autofocus via useRef and clear button.
 * Course concept: useRef for DOM focus, controlled input, accessibility label.
 */
import { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import Button from './Button.jsx';
import '../styles/SearchBar.css';

function SearchBar({ value, onChange, placeholder = 'Search by name or roll no...' }) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  return (
    <div className="search-bar">
      <Search size={18} className="search-bar-icon" aria-hidden="true" />
      <label htmlFor="student-search" className="sr-only">
        Search students
      </label>
      <input
        ref={inputRef}
        id="student-search"
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="search-bar-input"
      />
      {value && (
        <Button
          variant="ghost"
          size="small"
          onClick={() => onChange('')}
          ariaLabel="Clear search"
        >
          <X size={16} />
        </Button>
      )}
    </div>
  );
}

export default SearchBar;
