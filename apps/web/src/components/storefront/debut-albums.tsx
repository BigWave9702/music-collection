'use client';

import { useLanguage } from '../language-provider';
import styles from './debut-albums.module.css';
import { ThemeWave } from './theme-wave';

const albums = [
  { title: 'AFTER HOURS', artist: 'NOVA', art: 0 },
  { title: 'NEON BLOOM', artist: 'REI', art: 1 },
  { title: 'MOTION', artist: 'JUNO', art: 2 },
  { title: 'SOUL SIGNAL', artist: 'SOL & THE CITY', art: 3 },
  { title: 'ECHOES IN BLUE', artist: 'THE HAZE', art: 4 },
  { title: 'SLOW WAVES', artist: 'MINH AN', art: 5 },
  { title: 'DAYDREAM', artist: 'LUMI', art: 6 },
  { title: 'MIDNIGHT RADIO', artist: 'MAYA LANE', art: 7 },
  { title: 'SUNDAY TAPE', artist: 'LOFI CLUB', art: 8 },
  { title: 'CITY LIGHTS', artist: 'ORBIT', art: 1 },
  { title: 'DREAMSCAPE', artist: 'WAVE', art: 4 },
  { title: 'GOLDEN HOUR', artist: 'ELIO', art: 5 },
];

export function DebutAlbums() {
  const { language } = useLanguage();
  const vi = language === 'vi';

  return (
    <section className={styles.section} aria-labelledby="debut-albums-title">
      <ThemeWave tone="dark" />
      <p className={styles.eyebrow}>
        {vi ? 'Ủng hộ những nghệ sĩ bạn yêu thích với' : 'support your local artists with'}
      </p>
      <h2 id="debut-albums-title">{vi ? 'album đầu tay' : 'the debut albums'}</h2>
      <div className={styles.grid}>
        {albums.map((album) => (
          <article
            key={album.title}
            className={styles.tile}
            tabIndex={0}
            aria-label={`${album.title} — ${album.artist} (${vi ? 'minh họa' : 'sample'})`}
          >
            <div className={`${styles.art} ${styles[`art${album.art}`]}`} aria-hidden="true" />
            <div className={styles.caption} aria-hidden="true">
              <strong>{album.title}</strong>
              <span>{album.artist}</span>
            </div>
          </article>
        ))}
      </div>
      <p className={styles.credit}>
        {vi ? 'Tuyển chọn bởi MCollection' : 'curated for you by MCollection'}
      </p>
    </section>
  );
}
