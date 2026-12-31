'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArtistReviews } from './artist-reviews';
import { ArtistVideos } from './artist-videos';
import { ArtistDiscovery } from './artist-discovery';
import { ArtistCardSlider } from './artist-card-slider';
import { ArtistContentCard } from './artist-content-card';
import { masterHref } from './master-data';
import { useLanguage } from '../language-provider';
import { artists, artistSlug, type Release } from './catalog-data';
import styles from './artist-profile.module.css';

type Artist = (typeof artists)[number];

export function ArtistDetail({ artist, releases }: { artist: Artist; releases: Release[] }) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const isTravis = artist.name === 'Travis Scott';
  const [category, setCategory] = useState<'popular' | 'album' | 'single'>('popular');
  const [expanded, setExpanded] = useState(false);
  const results = useMemo(() => {
    const hasFeatured = releases.some((release) => release.featured);
    return releases.filter((release) =>
      category === 'popular' ? !hasFeatured || release.featured : release.kind === category,
    );
  }, [releases, category]);
  const discographyUrl = `/artists/${artistSlug(artist.name)}/discography`;

  return (
    <div className={styles.page}>
      <section className={styles.banner} aria-labelledby="artist-banner-title">
        <div
          className={
            isTravis ? styles.travisBanner : `${styles.bannerArtwork} ${styles[`art${artist.art}`]}`
          }
          aria-hidden="true"
        />
        <div className={styles.bannerContent}>
          <span className={styles.bannerEyebrow}>{vi ? 'NGHỆ SĨ' : 'ARTIST'}</span>
          <h1 id="artist-banner-title">{artist.name}</h1>
          {isTravis ? (
            <>
              <p
                id="artist-banner-description"
                className={expanded ? styles.bannerDescriptionExpanded : styles.bannerDescription}
              >
                Jacques Berman Webster II, được biết đến với nghệ danh Travis Scott là rapper, ca
                sĩ, nghệ sĩ sáng tác và sản xuất nhạc người Mỹ. Vào năm 2012, anh đã kí hợp đồng thu
                âm với hãng Epic Records. Vào tháng 11 cùng năm, anh cũng kí hợp đồng với hãng GOOD
                Music của Kanye West, hợp tác với công ty nhỏ tên Very GOOD Beats, sau khi được xuất
                hiện trong album phòng thu tổng hợp tên Cruel Summer năm 2012 của hãng. Vào tháng 4
                năm 2013, anh được cho rằng là đã kí hợp đồng thu âm với hãng Grand Hustle của nghệ
                sĩ T.I.. Bản thu âm dài hơi của anh mang tên Owl Pharaoh được phát hàng vào tháng 5
                năm 2013. Tiếp theo sau đó là bản thu âm thứ hai mang tên Days Before Rodeo được
                phát hành vào tháng 8 năm 2014. Album ra mắt đầu tiên của anh là Rodeo được lên kệ
                vào tháng 9 năm 2015 cùng với single mở đường &quot;Antidote&quot;, lọt vào top 20
                bảng xếp hạng âm nhạc 100 Billboard Mỹ. Album thứ hai của anh, Birds in the Trap
                Sing McKnight, phát hành vào tháng 9 năm 2016 nhận được nhiều phản hồi và đánh giá
                tích cực. Năm tiếp theo đó, anh phát hành album hợp tác với Quavo mang tên Huncho
                Jack, Jack Huncho dưới tên Huncho Jack.
              </p>
              <button
                type="button"
                className={styles.bannerExpand}
                aria-expanded={expanded}
                aria-controls="artist-banner-description"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? (vi ? 'Thu gọn' : 'Show less') : vi ? 'Xem thêm' : 'Read more'}
              </button>
              {expanded && (
                <p className={styles.bannerSource}>
                  {vi ? 'Nguồn:' : 'Source:'}{' '}
                  <a
                    href="https://vi.wikipedia.org/wiki/Travis_Scott"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Wikipedia
                  </a>{' '}
                  ·{' '}
                  <a
                    href="https://creativecommons.org/licenses/by-sa/3.0/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    CC BY-SA 3.0
                  </a>
                </p>
              )}
            </>
          ) : (
            <p>
              {artist.genre} · {artist.country}
            </p>
          )}
          <a className={styles.bannerAction} href="#discography">
            {vi ? 'Khám phá các bản phát hành' : 'Explore releases'}{' '}
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
      <div className={styles.container}>
        <div className={styles.mainLayout}>
          <section
            id="discography"
            className={styles.discography}
            aria-labelledby="discography-title"
          >
            <div className={styles.heading}>
              <h2 id="discography-title">
                <Link className={styles.headingLink} href={discographyUrl}>
                  Discography
                </Link>
              </h2>
              <Link className={styles.showAll} href={discographyUrl}>
                {vi ? 'Xem tất cả' : 'Show all'}
              </Link>
            </div>
            <div
              className={styles.tabs}
              aria-label={vi ? 'Loại bản phát hành' : 'Release category'}
            >
              <button
                type="button"
                aria-pressed={category === 'popular'}
                onClick={() => setCategory('popular')}
              >
                {vi ? 'Phát hành phổ biến' : 'Popular releases'}
              </button>
              <button
                type="button"
                aria-pressed={category === 'album'}
                onClick={() => setCategory('album')}
              >
                Albums
              </button>
              <button
                type="button"
                aria-pressed={category === 'single'}
                onClick={() => setCategory('single')}
              >
                {vi ? 'Đĩa đơn và EP' : 'Singles and EPs'}
              </button>
            </div>
            {results.length ? (
              <ArtistCardSlider key={category} count={results.length} label="Discography" vi={vi}>
                {results.map((release) => (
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
                        : isTravis
                          ? {
                              type: 'placeholder',
                              label: vi ? 'Chưa có ảnh bìa' : 'Cover unavailable',
                            }
                          : {
                              type: 'sprite',
                              index: release.art,
                              alt: `${vi ? 'Ảnh minh họa cho' : 'Sample artwork for'} ${release.title}`,
                            }
                    }
                  />
                ))}
              </ArtistCardSlider>
            ) : (
              <p className={styles.empty}>
                {vi ? 'Chưa có bản phát hành trong mục này.' : 'No releases in this category yet.'}
              </p>
            )}
          </section>
          <ArtistVideos artistName={artist.name} />
          <ArtistDiscovery artist={artist} />
          <ArtistReviews key={artist.name} artistName={artist.name} />
        </div>
      </div>
    </div>
  );
}
