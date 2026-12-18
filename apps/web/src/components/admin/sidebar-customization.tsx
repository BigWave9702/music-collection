'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../language-provider';
import styles from './sidebar-customization.module.css';

type MenuItem = { id: string; label: string; content: React.ReactNode };
export function SortableMenu({
  items,
  storageKey,
  fallbackStorageKey,
  label,
}: {
  items: MenuItem[];
  storageKey: string;
  fallbackStorageKey?: string;
  label: string;
}) {
  const { language } = useLanguage();
  const [order, setOrder] = useState<string[]>([]);
  const [dragging, setDragging] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const draggingRef = useRef<string | null>(null);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(storageKey) ??
          (fallbackStorageKey ? localStorage.getItem(fallbackStorageKey) : null) ??
          '[]',
      );
      if (Array.isArray(saved) && saved.every((id) => typeof id === 'string')) setOrder(saved);
    } catch {
      /* Keep default order. */
    }
  }, [storageKey, fallbackStorageKey]);
  const ordered = [...items].sort((a, b) => {
    const ai = order.indexOf(a.id),
      bi = order.indexOf(b.id);
    return (
      (ai < 0 ? items.length + items.indexOf(a) : ai) -
      (bi < 0 ? items.length + items.indexOf(b) : bi)
    );
  });
  const move = useCallback(
    (from: string, to: string) => {
      const ids = ordered.map((item) => item.id),
        source = ids.indexOf(from),
        target = ids.indexOf(to);
      if (source < 0 || target < 0 || source === target) return;
      ids.splice(target, 0, ids.splice(source, 1)[0]);
      setOrder(ids);
      try {
        localStorage.setItem(storageKey, JSON.stringify(ids));
      } catch {
        /* Keep the order in memory. */
      }
      const item = items.find((entry) => entry.id === from);
      setAnnouncement(
        language === 'vi'
          ? `${item?.label}: vị trí ${target + 1} / ${ids.length}`
          : `${item?.label}: position ${target + 1} of ${ids.length}`,
      );
    },
    [ordered, storageKey, items, language],
  );
  return (
    <>
      <div className={styles.sortable} aria-label={label}>
        {ordered.map((item, index) => (
          <div
            key={item.id}
            className={`${styles.row} ${dragging === item.id ? styles.dragging : ''}`}
            draggable
            tabIndex={0}
            role="group"
            aria-label={
              language === 'vi'
                ? `Sắp xếp ${item.label}; dùng phím mũi tên lên hoặc xuống`
                : `Reorder ${item.label}; use up or down arrow keys`
            }
            onDragStart={(event) => {
              draggingRef.current = item.id;
              setDragging(item.id);
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('text/plain', item.id);
            }}
            onDragEnd={() => {
              draggingRef.current = null;
              setDragging(null);
            }}
            onKeyDown={(event) => {
              if (event.target !== event.currentTarget) return;
              const target =
                event.key === 'ArrowUp' ? index - 1 : event.key === 'ArrowDown' ? index + 1 : -1;
              if (target >= 0 && target < ordered.length) {
                event.preventDefault();
                move(item.id, ordered[target].id);
              }
            }}
            onDragOver={(event) => {
              if (draggingRef.current) event.preventDefault();
            }}
            onDrop={(event) => {
              event.preventDefault();
              if (draggingRef.current) move(draggingRef.current, item.id);
              draggingRef.current = null;
              setDragging(null);
            }}
          >
            <div className={styles.content}>{item.content}</div>
          </div>
        ))}
      </div>
      <span className={styles.srOnly} role="status" aria-live="polite">
        {announcement}
      </span>
    </>
  );
}
