'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import styles from './release-catalog.module.css';

export function ReleasePageSize({
  value,
  onChange,
  vi,
}: {
  value: number;
  onChange: (value: number) => void;
  vi: boolean;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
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
    <div className={styles.pageSizeDropdown} ref={root}>
      <button
        ref={trigger}
        type="button"
        className={styles.sortTrigger}
        aria-expanded={open}
        aria-controls="release-page-size-options"
        onClick={() => setOpen(!open)}
      >
        <span className={styles.sortLabel}>{vi ? 'Hiển thị:' : 'Show:'}</span>
        <span>{value}</span>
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
        <div
          id="release-page-size-options"
          className={styles.sortMenu}
          aria-label={vi ? 'Số kết quả mỗi trang' : 'Results per page'}
        >
          {[12, 25, 50, 100].map((size, index) => (
            <button
              key={size}
              type="button"
              className={styles.sortOption}
              style={{ '--sort-index': index } as CSSProperties}
              aria-pressed={size === value}
              onClick={() => {
                onChange(size);
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              {size}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
