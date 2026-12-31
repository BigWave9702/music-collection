'use client';

import Link from 'next/link';
import { useLanguage } from '../language-provider';
import { artistSlug } from './catalog-data';
import { ArtistCardSlider } from './artist-card-slider';
import { ArtistContentCard } from './artist-content-card';
import { ArtistContentList } from './artist-content-list';
import styles from './artist-profile.module.css';

const sampleVideos: Record<string, string[]> = {
  'Travis Scott': [
    'MY EYES (Pompeii)',
    'THANK GOD (Pompeii)',
    'SIRENS',
    'I KNOW ?',
    'FE!N (feat. Playboi Carti)',
    'Trance',
  ],
};

export function ArtistVideos({ artistName, full = false }: { artistName: string; full?: boolean }) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const videos = sampleVideos[artistName] ?? [];
  const artistUrl = `/artists/${artistSlug(artistName)}`;
  const cards = videos.map((title) => (
    <ArtistContentCard
      key={title}
      title={title}
      subtitle={artistName}
      variant="video"
      pointerOnCard={false}
      artwork={{
        type: 'placeholder',
        label: vi ? 'Chưa có hình video' : 'Video image unavailable',
      }}
    />
  ));
  const heading = full ? (
    <h1>Music Video</h1>
  ) : (
    <h2 id="artist-videos-title">
      <Link className={styles.headingLink} href={`${artistUrl}/videos`}>
        Music Video
      </Link>
    </h2>
  );
  return (
    <section
      className={styles.videoSection}
      aria-labelledby={full ? undefined : 'artist-videos-title'}
    >
      {full && (
        <Link className={styles.backLink} href={artistUrl}>
          ← {artistName}
        </Link>
      )}
      <div className={styles.heading}>
        {heading}
        {!full && (
          <Link className={styles.showAll} href={`${artistUrl}/videos`}>
            {vi ? 'Xem tất cả' : 'Show all'}
          </Link>
        )}
      </div>
      {full ? (
        <ArtistContentList
          cards={cards}
          vi={vi}
          emptyMessage={vi ? 'Chưa có video trong danh mục.' : 'No videos in the catalog yet.'}
        />
      ) : videos.length ? (
        <ArtistCardSlider count={videos.length} label="Music Video" vi={vi}>
          {cards}
        </ArtistCardSlider>
      ) : (
        <p className={styles.empty}>
          {vi ? 'Chưa có video trong danh mục.' : 'No videos in the catalog yet.'}
        </p>
      )}
    </section>
  );
}
