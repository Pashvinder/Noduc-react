/*
 * Context provider for theme, text scale, and contrast persisted in localStorage.
 * Course concept: Context API, useEffect DOM attribute sync, custom hooks.
 */
import { createContext, useContext, useEffect } from 'react';
import useLocalStorage from '../hooks/useLocalStorage.js';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useLocalStorage('nodus_theme', 'light');
  const [largeText, setLargeText] = useLocalStorage('nodus_large_text', false);
  const [highContrast, setHighContrast] = useLocalStorage('nodus_high_contrast', false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-font-scale', largeText ? 'large' : 'normal');
  }, [largeText]);

  useEffect(() => {
    document.documentElement.setAttribute('data-contrast', highContrast ? 'high' : 'normal');
  }, [highContrast]);

  function toggleTheme() {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }

  function toggleLargeText() {
    setLargeText((prev) => !prev);
  }

  function toggleHighContrast() {
    setHighContrast((prev) => !prev);
  }

  const value = {
    theme,
    toggleTheme,
    largeText,
    toggleLargeText,
    highContrast,
    toggleHighContrast,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return context;
}
