'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLanguage } from '../language-provider';
import { artistSlug } from './catalog-data';
import type { masters } from './master-data';
import { DisplayViewMenu, type DisplayView } from './display-view-menu';
import { MasterVersions } from './master-versions';
import styles from './master-detail.module.css';

function dominantColor(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, 64, 64);
  const pixels = context.getImageData(0, 0, 64, 64).data;
  const bins = new Map<string, { count: number; r: number; g: number; b: number }>();
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue;
    const r = pixels[i],
      g = pixels[i + 1],
      b = pixels[i + 2];
    const key = `${r >> 5},${g >> 5},${b >> 5}`;
    const bin = bins.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
    bin.count++;
    bin.r += r;
    bin.g += g;
    bin.b += b;
    bins.set(key, bin);
  }
  const dominant = [...bins.values()].sort((a, b) => b.count - a.count)[0];
  if (!dominant) return null;
  const sampled = [dominant.r, dominant.g, dominant.b].map((value) => value / dominant.count);
  const gray = sampled[0] * 0.2126 + sampled[1] * 0.7152 + sampled[2] * 0.0722;
  const rgb = sampled.map((value) => Math.round(value * 0.5 + gray * 0.5));
  const luminance = rgb
    .map((value) => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    })
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
  return {
    background: `rgb(${rgb.join(', ')})`,
    foreground: luminance > 0.179 ? '#121212' : '#fff',
  };
}

export function MasterDetail({ master }: { master: (typeof masters)[number] }) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const [view, setView] = useState<DisplayView>('list');
  const [palette, setPalette] = useState<{ background: string; foreground: string } | null>(null);
  useEffect(() => {
    setPalette(null);
    if (!master.coverUrl) return;
    let active = true;
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      try {
        if (active) setPalette(dominantColor(image));
      } catch {
        if (active) setPalette(null);
      }
    };
    image.onerror = () => {
      if (active) setPalette(null);
    };
    image.src = master.coverUrl;
    return () => {
      active = false;
      image.onload = null;
      image.onerror = null;
    };
  }, [master.coverUrl]);
  return (
    <main className={styles.page}>
      <section
        className={styles.hero}
        aria-labelledby="master-title"
        style={
          palette ? { backgroundColor: palette.background, color: palette.foreground } : undefined
        }
      >
        <div className={styles.heroInner}>
          <div className={styles.cover}>
            {master.coverUrl && (
              <img src={master.coverUrl} alt={`${vi ? 'Bìa' : 'Cover of'} ${master.title}`} />
            )}
          </div>
          <div className={styles.details}>
            <span className={styles.kind}>{master.kind === 'album' ? 'Album' : 'Single'}</span>
            <h1 id="master-title">{master.title}</h1>
            <p>
              <Link href={`/artists/${artistSlug(master.artist)}`}>{master.artist}</Link>
              <span aria-hidden="true"> · </span>
              {master.year}
              <span aria-hidden="true"> · </span>
              {master.tracks.length} {vi ? 'bài hát' : 'tracks'}
            </p>
          </div>
        </div>
      </section>
      <section className={styles.tracks} aria-labelledby="master-tracks-title">
        <div className={styles.trackToolbar}>
          <h2 id="master-tracks-title">{vi ? 'Danh sách bài hát' : 'Tracklist'}</h2>
          <DisplayViewMenu value={view} onChange={setView} vi={vi} />
        </div>
        {view !== 'grid' && (
          <div className={styles.trackHeading}>
            <span>#</span>
            <span>{vi ? 'Bài hát' : 'Title'}</span>
          </div>
        )}
        <ol
          className={
            view === 'grid'
              ? styles.trackGrid
              : view === 'compact'
                ? styles.trackCompact
                : styles.trackList
          }
        >
          {master.tracks.map((track, index) => (
            <li key={track} className={styles.track}>
              <span className={styles.trackNumber}>{index + 1}</span>
              {view === 'grid' && master.coverUrl && (
                <img className={styles.trackCover} src={master.coverUrl} alt="" loading="lazy" />
              )}
              <div className={styles.trackInfo}>
                <span className={styles.trackTitle}>{track}</span>
                {view !== 'compact' && <span className={styles.trackArtist}>{master.artist}</span>}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <MasterVersions title={master.title} coverUrl={master.coverUrl} vi={vi} />
    </main>
  );
}
