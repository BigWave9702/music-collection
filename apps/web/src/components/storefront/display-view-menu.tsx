'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import styles from './display-view-menu.module.css';

export type DisplayView = 'grid' | 'list' | 'compact';

function ViewIcon({ view }: { view: DisplayView }) {
  return (
    <svg
      className={styles.icon}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {view === 'grid' ? (
        <>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </>
      ) : view === 'list' ? (
        <>
          <path d="M9 5h12M9 12h12M9 19h12" />
          <path d="M3 5h2M3 12h2M3 19h2" />
        </>
      ) : (
        <path d="M4 5h16M4 12h16M4 19h16" />
      )}
    </svg>
  );
}

export function DisplayViewMenu({
  value,
  onChange,
  vi,
}: {
  value: DisplayView;
  onChange: (view: DisplayView) => void;
  vi: boolean;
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
  const label = (view: DisplayView) =>
    view === 'grid'
      ? vi
        ? 'Dạng lưới'
        : 'Grid'
      : view === 'list'
        ? vi
          ? 'Danh sách'
          : 'List'
        : vi
          ? 'Thu gọn'
          : 'Compact';
  return (
    <div className={styles.root} ref={root}>
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${vi ? 'Kiểu hiển thị' : 'Display mode'}: ${label(value)}`}
        onClick={() => setOpen(!open)}
      >
        <span>{label(value)}</span>
        <ViewIcon view={value} />
      </button>
      {open && (
        <div id={menuId} className={styles.menu} aria-label={vi ? 'Kiểu hiển thị' : 'Display mode'}>
          {(['grid', 'list', 'compact'] as const).map((option, index) => (
            <button
              key={option}
              type="button"
              className={styles.option}
              style={{ '--view-index': index } as CSSProperties}
              aria-pressed={value === option}
              onClick={() => {
                onChange(option);
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              <ViewIcon view={option} />
              {label(option)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
