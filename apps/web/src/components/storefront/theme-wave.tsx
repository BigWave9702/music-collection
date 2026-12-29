'use client';

import { createContext, useContext, useLayoutEffect, useRef } from 'react';
import styles from './theme-wave.module.css';

export const ThemeWaveContext = createContext(0);

export function ThemeWave({ tone }: { tone: 'light' | 'dark' | 'form' }) {
  const version = useContext(ThemeWaveContext);
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const layer = ref.current;
    const card = document.querySelector<HTMLElement>('[data-wave-origin]');
    const section = layer?.parentElement;
    if (
      !layer ||
      !section ||
      !card ||
      !version ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const origin = card.getBoundingClientRect();
    const bounds = section.getBoundingClientRect();
    const x = origin.left - bounds.left;
    const y = origin.top - bounds.top;
    const radius = Math.max(
      ...Array.from(document.querySelectorAll<HTMLElement>('[data-theme-wave]'), (item) => {
        const rect = item.getBoundingClientRect();
        return Math.hypot(
          Math.max(Math.abs(origin.left - rect.left), Math.abs(origin.left - rect.right)),
          Math.max(Math.abs(origin.top - rect.top), Math.abs(origin.top - rect.bottom)),
        );
      }),
    );
    const animation = layer.animate(
      [
        { clipPath: `circle(0px at ${x}px ${y}px)` },
        { clipPath: `circle(${radius}px at ${x}px ${y}px)` },
      ],
      { duration: 5600, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' },
    );
    animation.onfinish = () => animation.cancel();
    return () => animation.cancel();
  }, [version]);

  return (
    <div
      ref={ref}
      data-theme-wave=""
      className={`${styles.layer} ${styles[tone]}`}
      aria-hidden="true"
    />
  );
}
