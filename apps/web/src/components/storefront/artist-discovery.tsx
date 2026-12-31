'use client';

import Link from 'next/link';
import { useLanguage } from '../language-provider';
import { artists, artistSlug } from './catalog-data';
import { ArtistCardSlider } from './artist-card-slider';
import { ArtistContentCard } from './artist-content-card';
import { ArtistContentList } from './artist-content-list';
import styles from './artist-profile.module.css';

type Artist = (typeof artists)[number];
type Appearance = { title: string; artist: string; year: number; coverUrl: string };

const appearances: Record<string, Appearance[]> = {
  'Travis Scott': [
    {
      title: "WE DON'T TRUST YOU",
      artist: 'Future, Metro Boomin',
      year: 2024,
      coverUrl:
        'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/4e/9f/7b/4e9f7b71-28ad-a8dc-9b34-da532feb82f6/196871937382.jpg/296x296bf.webp',
    },
    {
      title: 'Certified Lover Boy',
      artist: 'Drake',
      year: 2021,
      coverUrl:
        'https://is1-ssl.mzstatic.com/image/thumb/Video115/v4/03/ca/97/03ca97b7-ce80-dc0a-ea44-dd28c3fc7427/Jobf76744bb-98d6-4ff2-9b82-b90806dd2d0b-123773021-PreviewImage_preview_image_nonvideo_sdr-Time1631201193058.png/296x296bb.webp',
    },
    {
      title: 'The Voice of the Heroes',
      artist: 'Lil Baby, Lil Durk',
      year: 2021,
      coverUrl:
        'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/60/b5/ef/60b5ef3d-f5d0-e066-7ce6-4508229eac60/21UMGIM47175.rgb.jpg/296x296bb.webp',
    },
    {
      title: 'So Much Fun',
      artist: 'Young Thug',
      year: 2019,
      coverUrl:
        'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/1f/f3/57/1ff35761-4124-912a-baef-02b236c977df/075679838612.jpg/296x296bb.webp',
    },
    {
      title: 'Die Lit',
      artist: 'Playboi Carti',
      year: 2018,
      coverUrl:
        'https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/a2/38/52/a23852d9-21e4-5ac5-6d75-2682fecdda46/18UMGIM26096.rgb.jpg/296x296bb.webp',
    },
    {
      title: 'Without Warning',
      artist: '21 Savage, Offset, Metro Boomin',
      year: 2017,
      coverUrl:
        'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/24/25/f6/2425f66c-acda-ef4f-5682-ad543e088507/886446838526.jpg/296x296bb.webp',
    },
    {
      title: 'Ctrl',
      artist: 'SZA',
      year: 2017,
      coverUrl:
        'https://is1-ssl.mzstatic.com/image/thumb/Video112/v4/fc/1b/b5/fc1bb5f1-252f-24a3-53d3-38753dcbb135/Job23508cff-ee56-4c24-9025-020e49851f71-132680369-PreviewImage_preview_image_nonvideo_sdr-Time1654619187377.png/296x296bb.webp',
    },
  ],
};

export function ArtistDiscovery({
  artist,
  full,
}: {
  artist: Artist;
  full?: 'fans' | 'appearances';
}) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const artistUrl = `/artists/${artistSlug(artist.name)}`;
  const fansTitle = vi ? 'Người hâm mộ cũng thích' : 'Fans also like';
  const appearancesTitle = vi ? 'Album có sự góp mặt' : 'Appears on';
  const recommendations = artists
    .filter((item) => item.name !== artist.name)
    .sort((a, b) => Number(b.genre === artist.genre) - Number(a.genre === artist.genre));
  const featured = appearances[artist.name] ?? [];
  const artistCard = (item: Artist) => (
    <ArtistContentCard
      key={item.name}
      title={item.name}
      subtitle={vi ? 'Nghệ sĩ' : 'Artist'}
      variant="artist"
      href={`/artists/${artistSlug(item.name)}`}
      artwork={
        item.name === 'Travis Scott'
          ? { type: 'initials', text: 'TS' }
          : { type: 'sprite', index: item.art, alt: `${vi ? 'Ảnh của' : 'Image of'} ${item.name}` }
      }
    />
  );
  const appearanceCard = (item: Appearance) => (
    <ArtistContentCard
      key={item.title}
      title={item.title}
      subtitle={`${item.year} · ${item.artist}`}
      variant="album"
      pointerOnCard={false}
      artwork={{
        type: 'image',
        src: item.coverUrl,
        alt: `${vi ? 'Bìa' : 'Cover of'} ${item.title}`,
      }}
    />
  );
  if (full) {
    const isFans = full === 'fans';
    return (
      <section className={styles.discoverySection}>
        <Link className={styles.backLink} href={artistUrl}>
          ← {artist.name}
        </Link>
        <div className={styles.heading}>
          <h1>{isFans ? fansTitle : appearancesTitle}</h1>
        </div>
        <ArtistContentList
          cards={isFans ? recommendations.map(artistCard) : featured.map(appearanceCard)}
          vi={vi}
          emptyMessage={
            isFans
              ? vi
                ? 'Chưa có nghệ sĩ đề xuất.'
                : 'No recommendations yet.'
              : vi
                ? 'Chưa có album trong danh mục.'
                : 'No albums in the catalog yet.'
          }
        />
      </section>
    );
  }
  const preview = recommendations.slice(0, 10);
  return (
    <>
      <section className={styles.discoverySection} aria-labelledby="artist-recommendations-title">
        <div className={styles.heading}>
          <h2 id="artist-recommendations-title">
            <Link className={styles.headingLink} href={`${artistUrl}/fans`}>
              {fansTitle}
            </Link>
          </h2>
          <Link className={styles.showAll} href={`${artistUrl}/fans`}>
            {vi ? 'Xem tất cả' : 'Show all'}
          </Link>
        </div>
        {preview.length ? (
          <ArtistCardSlider count={preview.length} label={fansTitle} vi={vi} step="item">
            {preview.map(artistCard)}
          </ArtistCardSlider>
        ) : (
          <p className={styles.empty}>
            {vi ? 'Chưa có nghệ sĩ đề xuất.' : 'No recommendations yet.'}
          </p>
        )}
      </section>
      <section className={styles.discoverySection} aria-labelledby="artist-appearances-title">
        <div className={styles.heading}>
          <h2 id="artist-appearances-title">
            <Link className={styles.headingLink} href={`${artistUrl}/appearances`}>
              {appearancesTitle}
            </Link>
          </h2>
          <Link className={styles.showAll} href={`${artistUrl}/appearances`}>
            {vi ? 'Xem tất cả' : 'Show all'}
          </Link>
        </div>
        {featured.length ? (
          <ArtistCardSlider count={featured.length} label={appearancesTitle} vi={vi}>
            {featured.map(appearanceCard)}
          </ArtistCardSlider>
        ) : (
          <p className={styles.empty}>
            {vi ? 'Chưa có album trong danh mục.' : 'No albums in the catalog yet.'}
          </p>
        )}
      </section>
    </>
  );
}
