/*
 * Accessibility toolbar buttons: larger text, high contrast, and theme toggle.
 * Course concept: Context API consumption, ARIA pressed state, reusable UI.
 */
import { ALargeSmall, Contrast, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import '../../styles/AccessibilityControls.css';

function AccessibilityControls() {
  const {
    theme,
    toggleTheme,
    largeText,
    toggleLargeText,
    highContrast,
    toggleHighContrast,
  } = useTheme();

  return (
    <div className="a11y-controls" role="group" aria-label="Accessibility controls">
      <button
        type="button"
        className={largeText ? 'a11y-btn a11y-btn-active' : 'a11y-btn'}
        onClick={toggleLargeText}
        aria-pressed={largeText}
        aria-label="Toggle larger text"
        title="Larger text"
      >
        <ALargeSmall size={17} />
      </button>

      <button
        type="button"
        className={highContrast ? 'a11y-btn a11y-btn-active' : 'a11y-btn'}
        onClick={toggleHighContrast}
        aria-pressed={highContrast}
        aria-label="Toggle high contrast"
        title="High contrast"
      >
        <Contrast size={17} />
      </button>

      <button
        type="button"
        className="a11y-btn"
        onClick={toggleTheme}
        aria-pressed={theme === 'dark'}
        aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        title={theme === 'light' ? 'Dark mode' : 'Light mode'}
      >
        {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
      </button>
    </div>
  );
}

export default AccessibilityControls;
