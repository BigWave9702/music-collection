'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useLanguage } from '../language-provider';
import { artistSlug, type artists, type Release } from './catalog-data';
import { ArtistContentList } from './artist-content-list';
import { ArtistContentCard } from './artist-content-card';
import { masterHref } from './master-data';
import { CatalogSelect } from './catalog-select';
import { DisplayViewMenu, type DisplayView } from './display-view-menu';
import styles from './artist-profile.module.css';

type Artist = (typeof artists)[number];

// Track details are optional until the catalog is connected to a complete tracklist.
const tracksByRelease: Record<string, string[]> = {
  UTOPIA: [
    'HYAENA',
    'THANK GOD',
    'MODERN JAM',
    'MY EYES',
    'GOD’S COUNTRY',
    'SIRENS',
    'MELTDOWN',
    'FE!N',
  ],
  ASTROWORLD: ['STARGAZING', 'CAROUSEL', 'SICKO MODE', 'R.I.P. SCREW', 'STOP TRYING TO BE GOD'],
  'Birds in the Trap Sing McKnight': [
    'the ends',
    'way back',
    'coordinate',
    'through the late night',
    'beibs in the trap',
  ],
  Rodeo: ['Pornography', 'Oh My Dis Side', '3500', 'Wasted', '90210'],
  'Days Before Rodeo': ['Days Before Rodeo: The Prayer', 'Mamacita', 'Quintana Pt. 2'],
  'HIGHEST IN THE ROOM': ['HIGHEST IN THE ROOM'],
  '4X4': ['4X4'],
};

function ReleaseEntry({ release, vi }: { release: Release; vi: boolean }) {
  const tracks = release.artist === 'Travis Scott' ? (tracksByRelease[release.title] ?? []) : [];
  const kind =
    release.kind === 'album' ? 'Album' : release.kind === 'single' ? 'Single' : release.format;
  return (
    <article className={styles.releaseEntry}>
      <div className={styles.releaseHeader}>
        {release.coverUrl ? (
          <div className={styles.releaseCover}>
            <img
              src={release.coverUrl}
              alt={`${vi ? 'Bìa' : 'Cover of'} ${release.title}`}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.style.display = 'none';
              }}
            />
          </div>
        ) : (
          <div
            className={`${styles.releaseCover} ${styles.releaseCoverSprite} ${styles[`art${release.art}`]}`}
            role="img"
            aria-label={`${vi ? 'Ảnh bìa' : 'Cover of'} ${release.title}`}
          />
        )}
        <div className={styles.releaseInfo}>
          <h2>
            {masterHref(release.artist, release.title) ? (
              <Link
                className={styles.headingLink}
                href={masterHref(release.artist, release.title)!}
              >
                {release.title}
              </Link>
            ) : (
              release.title
            )}
          </h2>
          <p>
            {kind} · {release.year}
          </p>
        </div>
      </div>
      {tracks.length > 0 && (
        <div
          className={styles.trackTable}
          role="table"
          aria-label={`${vi ? 'Bài hát trong' : 'Tracks on'} ${release.title}`}
        >
          <div className={styles.trackRowHeader} role="row">
            <span role="columnheader">#</span>
            <span role="columnheader">
              {release.kind === 'album'
                ? vi
                  ? 'Một số bài hát'
                  : 'Selected tracks'
                : vi
                  ? 'Bài hát'
                  : 'Title'}
            </span>
            <span role="columnheader">{vi ? 'Nghệ sĩ' : 'Artist'}</span>
          </div>
          {tracks.map((title, index) => (
            <div className={styles.trackRow} role="row" key={title}>
              <span role="cell">{index + 1}</span>
              <span role="cell">{title}</span>
              <span role="cell">{release.artist}</span>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

export function ArtistDiscography({ artist, releases }: { artist: Artist; releases: Release[] }) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('newest');
  const [view, setView] = useState<DisplayView>('list');
  const results = useMemo(
    () =>
      releases
        .filter((release) => category === 'all' || release.kind === category)
        .sort((a, b) =>
          sort === 'oldest'
            ? a.year - b.year
            : sort === 'title'
              ? a.title.localeCompare(b.title)
              : b.year - a.year,
        ),
    [releases, category, sort],
  );
  return (
    <div className={styles.page}>
      <div className={`${styles.container} ${styles.fullDiscography}`}>
        <Link className={styles.backLink} href={`/artists/${artistSlug(artist.name)}`}>
          ← {artist.name}
        </Link>
        <div className={styles.discographyToolbar}>
          <h1>{artist.name}</h1>
          <div className={styles.discographyControls}>
            <CatalogSelect
              label={vi ? 'Loại' : 'Type'}
              value={category}
              onChange={setCategory}
              options={[
                { value: 'all', label: vi ? 'Tất cả' : 'All' },
                { value: 'album', label: 'Albums' },
                { value: 'single', label: vi ? 'Đĩa đơn và EP' : 'Singles and EPs' },
              ]}
            />
            <CatalogSelect
              label={vi ? 'Sắp xếp' : 'Sort'}
              value={sort}
              onChange={setSort}
              options={[
                { value: 'newest', label: vi ? 'Mới nhất' : 'Release date' },
                { value: 'oldest', label: vi ? 'Cũ nhất' : 'Oldest first' },
                { value: 'title', label: vi ? 'Tên A–Z' : 'Title A–Z' },
              ]}
            />
            <DisplayViewMenu value={view} onChange={setView} vi={vi} />
          </div>
        </div>
        <ArtistContentList
          selectedView={view}
          stacked={view === 'list'}
          cards={results.map((release) =>
            view === 'list' ? (
              <ReleaseEntry key={release.title} release={release} vi={vi} />
            ) : (
              <ArtistContentCard
                key={release.title}
                href={masterHref(release.artist, release.title)}
                title={release.title}
                subtitle={`${release.year} · ${release.kind === 'album' ? 'Album' : release.kind === 'single' ? 'Single' : release.format}`}
                variant="album"
                artwork={
                  release.coverUrl
                    ? {
                        type: 'image',
                        src: release.coverUrl,
                        alt: `${vi ? 'Bìa' : 'Cover of'} ${release.title}`,
                      }
                    : artist.name === 'Travis Scott'
                      ? { type: 'placeholder', label: vi ? 'Chưa có ảnh bìa' : 'Cover unavailable' }
                      : {
                          type: 'sprite',
                          index: release.art,
                          alt: `${vi ? 'Ảnh bìa' : 'Cover of'} ${release.title}`,
                        }
                }
              />
            ),
          )}
          vi={vi}
          resetKey={`${category}-${sort}`}
          emptyMessage={
            vi ? 'Không tìm thấy bản phát hành phù hợp.' : 'No matching releases found.'
          }
        />
      </div>
    </div>
  );
}
