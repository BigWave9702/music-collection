'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import styles from './theme.module.css';
import { useLanguage } from './language-provider';

type Theme = 'light' | 'dark';
type ThemeContextValue = { theme: Theme; toggleTheme: () => void };
const ThemeContext = createContext<ThemeContextValue | null>(null);
const storageKey = 'mcollection-theme';
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === 'light' || saved === 'dark') setTheme(saved);
    } catch {
      /* Storage may be unavailable. */
    }
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      /* Theme still works for this session. */
    }
  }, [theme]);
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <div data-theme={theme} className={styles.theme}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { language } = useLanguage();
  const context = useContext(ThemeContext);
  if (!context) return null;
  const nextLabel =
    context.theme === 'dark'
      ? language === 'vi'
        ? 'Chuyển sang giao diện sáng'
        : 'Switch to light mode'
      : language === 'vi'
        ? 'Chuyển sang giao diện tối'
        : 'Switch to dark mode';
  return (
    <button
      type="button"
      className={`${styles.toggle} ${className}`}
      onClick={context.toggleTheme}
      aria-label={nextLabel}
      title={nextLabel}
    >
      {context.theme === 'dark' ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.9 13.2A9 9 0 0 1 10.8 3.1 9 9 0 1 0 20.9 13.2Z" />
        </svg>
      )}
    </button>
  );
}
