'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './artist-card-slider.module.css';

export function ArtistCardSlider({
  children,
  count,
  label,
  vi,
  step = 'page',
}: {
  children: ReactNode;
  count: number;
  label: string;
  vi: boolean;
  step?: 'page' | 'item';
}) {
  const track = useRef<HTMLDivElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const update = useCallback(() => {
    const element = track.current;
    if (!element) return;
    setHasOverflow(element.scrollWidth > element.clientWidth + 1);
    setCanGoBack(element.scrollLeft > 1);
    setCanGoForward(element.scrollLeft + element.clientWidth < element.scrollWidth - 1);
  }, []);
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener('scroll', update);
    };
  }, [count, update]);
  const move = (direction: number) => {
    const element = track.current;
    if (!element) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const firstCard = element.firstElementChild;
    const distance =
      step === 'item' && firstCard
        ? firstCard.getBoundingClientRect().width +
          (Number.parseFloat(window.getComputedStyle(element).columnGap) || 0)
        : element.clientWidth * 0.8;
    element.scrollBy({ left: direction * distance, behavior: reduced ? 'instant' : 'smooth' });
  };
  return (
    <div className={styles.slider}>
      <div ref={track} className={styles.track} role="region" aria-label={label} tabIndex={0}>
        {children}
      </div>
      {hasOverflow && (
        <>
          <button
            type="button"
            className={`${styles.arrow} ${styles.previous}`}
            aria-label={vi ? `Xem mục trước trong ${label}` : `Previous items in ${label}`}
            disabled={!canGoBack}
            onClick={() => move(-1)}
          >
            <span aria-hidden="true">‹</span>
          </button>
          <button
            type="button"
            className={`${styles.arrow} ${styles.next}`}
            aria-label={vi ? `Xem mục tiếp theo trong ${label}` : `Next items in ${label}`}
            disabled={!canGoForward}
            onClick={() => move(1)}
          >
            <span aria-hidden="true">›</span>
          </button>
        </>
      )}
    </div>
  );
}
