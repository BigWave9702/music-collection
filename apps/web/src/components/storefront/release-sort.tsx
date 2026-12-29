'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import styles from './release-catalog.module.css';

export type ReleaseSort = 'trending' | 'titleAsc' | 'titleDesc';
const options: { value: string; en: string; vi: string; available: boolean }[] = [
  { value: 'relevance', en: 'Relevance', vi: 'Mức độ liên quan', available: false },
  { value: 'additions', en: 'Latest Additions', vi: 'Mới thêm', available: false },
  { value: 'edits', en: 'Latest Edits', vi: 'Mới chỉnh sửa', available: false },
  { value: 'titleAsc', en: 'Title, A-Z', vi: 'Tên, A-Z', available: true },
  { value: 'titleDesc', en: 'Title, Z-A', vi: 'Tên, Z-A', available: true },
  { value: 'collected', en: 'Most Collected', vi: 'Được sưu tập nhiều nhất', available: false },
  { value: 'wanted', en: 'Most Wanted', vi: 'Được mong muốn nhiều nhất', available: false },
  { value: 'trending', en: 'Trending', vi: 'Xu hướng', available: true },
];

export function ReleaseSortMenu({
  value,
  onChange,
  vi,
}: {
  value: ReleaseSort;
  onChange: (value: ReleaseSort) => void;
  vi: boolean;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = options.find((option) => option.value === value)!;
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
    <div className={styles.sort} ref={root}>
      <button
        ref={trigger}
        className={styles.sortTrigger}
        type="button"
        aria-expanded={open}
        aria-controls="release-sort-options"
        onClick={() => setOpen(!open)}
      >
        <span className={styles.sortLabel}>{vi ? 'Sắp xếp:' : 'Sort:'}</span>
        <span>{vi ? selected.vi : selected.en}</span>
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
          id="release-sort-options"
          className={styles.sortMenu}
          aria-label={vi ? 'Tùy chọn sắp xếp' : 'Sort options'}
        >
          {options.map((option, index) => (
            <button
              key={option.value}
              type="button"
              className={styles.sortOption}
              style={{ '--sort-index': index } as CSSProperties}
              aria-pressed={value === option.value}
              disabled={!option.available}
              title={
                !option.available
                  ? vi
                    ? 'Chưa có dữ liệu để sắp xếp'
                    : 'Sort data is not available yet'
                  : undefined
              }
              onClick={() => {
                onChange(option.value as ReleaseSort);
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              {vi ? option.vi : option.en}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
