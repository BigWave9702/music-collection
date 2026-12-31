'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import styles from './release-catalog.module.css';

export type CatalogSelectOption<T extends string> = {
  value: T;
  label: string;
  disabled?: boolean;
  title?: string;
};

export function CatalogSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: CatalogSelectOption<T>[];
  onChange: (value: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  return (
    <div className={styles.toolbar}>
      <div className={styles.sort} ref={root}>
        <button
          ref={trigger}
          type="button"
          className={styles.sortTrigger}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen(!open)}
        >
          <span className={styles.sortLabel}>{label}:</span>
          <span>{options.find((option) => option.value === value)?.label}</span>
          <svg
            className={open ? styles.chevronOpen : styles.chevron}
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        {open && (
          <div id={menuId} className={styles.sortMenu} aria-label={label}>
            {options.map((option, index) => (
              <button
                key={option.value}
                type="button"
                className={styles.sortOption}
                style={{ '--sort-index': index } as CSSProperties}
                aria-pressed={value === option.value}
                disabled={option.disabled}
                title={option.title}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                  trigger.current?.focus();
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
