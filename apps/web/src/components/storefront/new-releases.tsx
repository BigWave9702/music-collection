'use client';

import { useLanguage } from '../language-provider';
import styles from './new-releases.module.css';
import { ThemeWave } from './theme-wave';

const releases = [
  { title: 'AFTER HOURS', artist: 'NOVA', art: 0, size: 'large' },
  { title: 'NEON BLOOM', artist: 'REI', art: 1, size: 'small' },
  { title: 'MOTION', artist: 'JUNO', art: 2, size: 'small' },
  { title: 'SOUL SIGNAL', artist: 'SOL & THE CITY', art: 3, size: 'large' },
  { title: 'ECHOES IN BLUE', artist: 'THE HAZE', art: 4, size: 'small' },
  { title: 'SLOW WAVES', artist: 'MINH AN', art: 5, size: 'small' },
  { title: 'DAYDREAM', artist: 'LUMI', art: 6, size: 'large' },
  { title: 'MIDNIGHT RADIO', artist: 'MAYA LANE', art: 7, size: 'large' },
  { title: 'SUNDAY TAPE', artist: 'LOFI CLUB', art: 8, size: 'large' },
  { title: 'CITY LIGHTS', artist: 'ORBIT', art: 1, size: 'small' },
  { title: 'DREAMSCAPE', artist: 'WAVE', art: 4, size: 'small' },
  { title: 'ECHO CHAMBER', artist: 'AURA', art: 2, size: 'small' },
  { title: 'GOLDEN HOUR', artist: 'ELIO', art: 5, size: 'small' },
  { title: 'SOFT FOCUS', artist: 'LYRA', art: 8, size: 'small' },
  { title: 'LATE NIGHT', artist: 'AERI', art: 3, size: 'small' },
];

export function NewReleases() {
  const { language } = useLanguage();
  const vi = language === 'vi';
  return (
    <section className={styles.section} aria-labelledby="new-releases-title">
      <ThemeWave tone="dark" />
      <h2 id="new-releases-title">new releases</h2>
      <div className={styles.grid}>
        {releases.map((release) => (
          <article
            key={release.title}
            className={`${styles.tile} ${release.size === 'large' ? styles.large : ''}`}
            tabIndex={0}
            aria-label={`${release.title} — ${release.artist} (${vi ? 'minh họa' : 'sample'})`}
          >
            <div className={`${styles.art} ${styles[`art${release.art}`]}`} aria-hidden="true" />
            <div className={styles.caption} aria-hidden="true">
              <strong>{release.title}</strong>
              <span>{release.artist}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
