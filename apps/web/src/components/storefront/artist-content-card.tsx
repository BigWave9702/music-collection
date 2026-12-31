'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import styles from './artist-profile.module.css';

type Artwork =
  | { type: 'image'; src: string; alt: string }
  | { type: 'sprite'; index: number; alt: string }
  | { type: 'initials'; text: string }
  | { type: 'placeholder'; label: string };

type ArtistContentCardProps = {
  title: string;
  subtitle: ReactNode;
  variant: 'album' | 'video' | 'artist';
  artwork: Artwork;
  href?: string;
  pointerOnCard?: boolean;
};

export function ArtistContentCard({
  title,
  subtitle,
  variant,
  artwork,
  href,
  pointerOnCard = true,
}: ArtistContentCardProps) {
  let visual: ReactNode;
  if (variant === 'video') {
    visual = (
      <div className={styles.videoPlaceholder} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </div>
    );
  } else if (artwork.type === 'image') {
    visual = (
      <div className={styles.previewPlaceholder}>
        <span aria-hidden="true">♪</span>
        <img
          className={styles.coverPhoto}
          src={artwork.src}
          alt={artwork.alt}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      </div>
    );
  } else if (artwork.type === 'sprite') {
    visual = (
      <div
        className={`${variant === 'artist' ? styles.recommendedArt : styles.previewArt} ${styles[`art${artwork.index}`]}`}
        role="img"
        aria-label={artwork.alt}
      />
    );
  } else if (artwork.type === 'initials') {
    visual = (
      <div className={styles.recommendedPlaceholder} aria-hidden="true">
        {artwork.text}
      </div>
    );
  } else {
    visual = (
      <div className={styles.previewPlaceholder} role="img" aria-label={artwork.label}>
        ♪
      </div>
    );
  }

  const content = (
    <>
      {visual}
      <h3>{title}</h3>
      <p>{subtitle}</p>
    </>
  );
  if (href)
    return (
      <Link className={`${styles.previewCard} ${styles.recommendedCard}`} href={href}>
        {content}
      </Link>
    );
  return (
    <article className={`${styles.previewCard} ${!pointerOnCard ? styles.staticCard : ''}`}>
      {content}
    </article>
  );
}
