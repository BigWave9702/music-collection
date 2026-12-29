'use client';

import { useLanguage } from '../language-provider';
import { ThemeWave } from './theme-wave';
import styles from './strategic-partners.module.css';

const partners = [
  'NOVA RECORDS',
  'STUDIO 08',
  'SOUNDWAVE',
  'LUMI MUSIC',
  'THE COLLECTIVE',
  'ECHO LABEL',
  'ORBIT AUDIO',
  'INDIE HOUSE',
];
const artists = [
  'NOVA',
  'REI',
  'JUNO',
  'SOL & THE CITY',
  'THE HAZE',
  'MINH AN',
  'LUMI',
  'MAYA LANE',
];

function PartnerGroup({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div className={styles.group} aria-hidden={duplicate || undefined}>
      {partners.map((name, index) => (
        <span key={name} className={styles.partner}>
          <span className={styles.mark} aria-hidden="true">
            {['✦', '◒', '◉', '△'][index % 4]}
          </span>
          {name}
        </span>
      ))}
    </div>
  );
}

function ArtistGroup({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div className={styles.group} aria-hidden={duplicate || undefined}>
      {artists.map((name, index) => (
        <span key={name} className={styles.artist}>
          <span className={`${styles.avatar} ${styles[`art${index}`]}`} aria-hidden="true" />
          <span>{name}</span>
        </span>
      ))}
    </div>
  );
}

export function StrategicPartners() {
  const { language } = useLanguage();
  const vi = language === 'vi';
  return (
    <section className={styles.section} aria-labelledby="strategic-partners-title">
      <ThemeWave tone="dark" />
      <div className={styles.content}>
        <p className={styles.eyebrow}>MCOLLECTION</p>
        <h2 id="strategic-partners-title">
          {vi ? 'Đối tác & Nghệ sĩ chiến lược' : 'Strategic Partners & Artists'}
        </h2>
        <p className={styles.note}>
          {vi ? 'Đối tác và nghệ sĩ minh họa' : 'Partners and artists shown are examples'}
        </p>
        <div className={styles.marquee} aria-label={vi ? 'Đối tác minh họa' : 'Sample partners'}>
          <div className={styles.track}>
            <PartnerGroup />
            <PartnerGroup duplicate />
          </div>
        </div>
        <div
          className={`${styles.marquee} ${styles.artistMarquee}`}
          aria-label={vi ? 'Nghệ sĩ minh họa' : 'Sample artists'}
        >
          <div className={`${styles.track} ${styles.reverse}`}>
            <ArtistGroup />
            <ArtistGroup duplicate />
          </div>
        </div>
      </div>
    </section>
  );
}
