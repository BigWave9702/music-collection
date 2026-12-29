'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { useLanguage } from '../language-provider';
import styles from './weekly-releases.module.css';
import { ThemeWave } from './theme-wave';

const releases = [
  {
    title: 'AFTER HOURS',
    artist: 'NOVA',
    category: 'Album',
    colors: ['#f6bd7a', '#dd5575', '#29245b'],
  },
  {
    title: 'ECHOES IN BLUE',
    artist: 'THE HAZE',
    category: 'EP',
    colors: ['#bddcf2', '#4778c2', '#151b4c'],
  },
  {
    title: 'MIDNIGHT RADIO',
    artist: 'MAYA LANE',
    category: 'Album',
    colors: ['#ffaf5e', '#d73a69', '#30236e'],
  },
  { title: 'DAYDREAM', artist: 'LUMI', category: 'EP', colors: ['#e9c5e7', '#a16ab9', '#3d286e'] },
  {
    title: 'SOUL SIGNAL',
    artist: 'SOL & THE CITY',
    category: 'Album',
    colors: ['#fbe4a7', '#d38c58', '#754264'],
  },
  {
    title: 'NEON BLOOM',
    artist: 'REI',
    category: 'Single',
    colors: ['#baf4c6', '#49a8a3', '#174465'],
  },
  { title: 'MOTION', artist: 'JUNO', category: 'EP', colors: ['#e6dce7', '#f08492', '#7a345e'] },
  {
    title: 'CITY LIGHTS',
    artist: 'ORBIT',
    category: 'Album',
    colors: ['#ffe095', '#eea157', '#763e68'],
  },
  {
    title: 'SLOW WAVES',
    artist: 'MINH AN',
    category: 'Single',
    colors: ['#a4dcdf', '#548abb', '#303771'],
  },
  {
    title: 'SUNDAY TAPE',
    artist: 'LOFI CLUB',
    category: 'Mixtape',
    colors: ['#fbe9b7', '#c99c87', '#775e89'],
  },
] as const;

type Release = (typeof releases)[number];
const colorStyle = (release: Release) =>
  ({
    '--art-light': release.colors[0],
    '--art-mid': release.colors[1],
    '--art-dark': release.colors[2],
  }) as CSSProperties;

function Cover({ release, rank }: { release: Release; rank: number }) {
  return (
    <div className={styles.cover} style={colorStyle(release)} aria-hidden="true">
      <span className={styles.coverOrbit} />
      <span className={styles.coverMark}>MC / {String(rank).padStart(2, '0')}</span>
      <span className={styles.coverTitle}>{release.title}</span>
      <span className={styles.coverArtist}>{release.artist}</span>
    </div>
  );
}

export function WeeklyReleases({ onColorChange }: { onColorChange?: (color: string) => void }) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const [active, setActive] = useState(0);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const [pointerDown, setPointerDown] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const gesture = useRef<{
    id: number;
    x: number;
    y: number;
    delta: number;
    dragging: boolean;
    centers: { offset: number; x: number }[];
    center: number;
  } | null>(null);
  const suppressClick = useRef(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    onColorChange?.(releases[active].colors[1]);
  }, [active, onColorChange]);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (pointerDown || keyboardFocused || reducedMotion) return;
    const timer = window.setInterval(
      () => setActive((index) => (index + 1) % releases.length),
      10000,
    );
    return () => window.clearInterval(timer);
  }, [pointerDown, keyboardFocused, reducedMotion]);
  const show = (offset: number) =>
    setActive((index) => (index + offset + releases.length) % releases.length);
  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const centers = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('article[data-slot]'),
    )
      .map((item) => ({
        offset: Number(item.dataset.slot),
        x: item.getBoundingClientRect().left + item.getBoundingClientRect().width / 2,
      }))
      .filter((item) => Math.abs(item.offset) <= 2);
    gesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      delta: 0,
      dragging: false,
      centers,
      center: rect.left + rect.width / 2,
    };
    setPointerDown(true);
  };
  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    const delta = event.clientX - current.x;
    if (!current.dragging) {
      if (Math.abs(delta) < 8 || Math.abs(delta) <= Math.abs(event.clientY - current.y)) return;
      current.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    current.delta = delta;
    setDragOffset(delta);
  };
  const finishDrag = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    gesture.current = null;
    if (current.dragging) {
      suppressClick.current = true;
      window.setTimeout(() => {
        suppressClick.current = false;
      }, 0);
      if (!cancelled) {
        const nearest = current.centers.reduce((best, item) =>
          Math.abs(item.x + current.delta - current.center) <
          Math.abs(best.x + current.delta - current.center)
            ? item
            : best,
        );
        if (nearest.offset) show(nearest.offset);
      }
    }
    setPointerDown(false);
    setDragging(false);
    setDragOffset(0);
  };

  return (
    <section
      className={styles.section}
      aria-labelledby="weekly-releases-title"
      onFocus={(event) => {
        if (event.target.matches(':focus-visible')) setKeyboardFocused(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocused(false);
      }}
    >
      <ThemeWave tone="light" />
      <div className={styles.heading}>
        <span>{vi ? 'MCollection giới thiệu' : 'MCollection presents'}</span>
        <h1 id="weekly-releases-title">{vi ? 'Top 10 tuần này' : 'Top 10 this week'}</h1>
        <p>
          {vi
            ? 'Những release nổi bật dành cho bộ sưu tập của bạn'
            : 'Featured releases for your collection'}
        </p>
      </div>
      <p id="weekly-carousel-instructions" className={styles.visuallyHidden}>
        {vi
          ? 'Kéo hoặc vuốt để chuyển release. Dùng phím mũi tên trái và phải để điều hướng.'
          : 'Drag or swipe to change releases. Use the left and right arrow keys to navigate.'}
      </p>
      <div
        className={styles.carousel}
        role="region"
        aria-roledescription="carousel"
        aria-label={vi ? 'Release nổi bật trong tuần' : 'Weekly featured releases'}
        aria-describedby="weekly-carousel-instructions"
        tabIndex={0}
        data-dragging={dragging || undefined}
        style={{ '--drag-x': `${dragOffset}px` } as CSSProperties}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={(event) => finishDrag(event)}
        onPointerCancel={(event) => finishDrag(event, true)}
        onLostPointerCapture={(event) => finishDrag(event, true)}
        onClickCapture={(event) => {
          if (suppressClick.current) {
            event.preventDefault();
            event.stopPropagation();
            suppressClick.current = false;
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            show(event.key === 'ArrowLeft' ? -1 : 1);
          }
        }}
      >
        <span className={styles.waveOrigin} aria-hidden="true">
          <span data-wave-origin="" />
        </span>
        {releases.map((release, index) => {
          const offset =
            ((index - active + releases.length + releases.length / 2) % releases.length) -
            releases.length / 2;
          const visible = Math.abs(offset) <= 2;
          return (
            <article
              key={release.title}
              className={styles.card}
              style={colorStyle(release)}
              data-slot={offset}
              aria-label={`${index + 1} / 10: ${release.title}`}
              aria-hidden={!visible}
              inert={!visible}
            >
              <div className={styles.cardContent}>
                <div className={styles.cardBackdrop} />
                <div className={styles.cardCover}>
                  <Cover release={release} rank={index + 1} />
                </div>
                <span className={styles.previewRank} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div
                  className={styles.featuredInfo}
                  aria-hidden={offset !== 0}
                  inert={offset !== 0}
                >
                  <div className={styles.tags}>
                    <span className={styles.rank}>#{String(index + 1).padStart(2, '0')}</span>
                    <span className={styles.category}>{release.category}</span>
                  </div>
                  <h2>{release.title}</h2>
                  <p>{release.artist}</p>
                  <button
                    type="button"
                    className={styles.more}
                    disabled
                    title={
                      vi
                        ? 'Trang chi tiết đang được phát triển'
                        : 'Release details are under development'
                    }
                  >
                    {vi ? 'Xem chi tiết' : 'View more'}
                  </button>
                </div>
              </div>
              {offset !== 0 && visible && (
                <button
                  type="button"
                  className={styles.selectCard}
                  onClick={() => setActive(index)}
                  aria-label={`${vi ? 'Xem release hạng' : 'View release number'} ${index + 1}: ${release.title}`}
                />
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
