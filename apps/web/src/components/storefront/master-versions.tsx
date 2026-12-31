'use client';

import { useState } from 'react';
import styles from './master-versions.module.css';

const versions = [
  {
    format: '2×LP, Album',
    label: 'Epic / Grand Hustle',
    catalog: '88875065201',
    country: 'US',
    year: 2015,
  },
  {
    format: 'CD, Album, Deluxe Edition, Digipak',
    label: 'Epic / Grand Hustle',
    catalog: '88875103362',
    country: 'US',
    year: 2015,
  },
  {
    format: 'CD, Album, Digipak',
    label: 'Epic / Grand Hustle',
    catalog: '88875065202',
    country: 'US',
    year: 2015,
  },
  {
    format: 'CD, Album',
    label: 'Epic / Grand Hustle / Sony Music',
    catalog: '88875146722',
    country: 'Europe',
    year: 2015,
  },
  {
    format: 'CD, Album, Deluxe Edition, Jewel Case',
    label: 'Sony Music',
    catalog: '88875103362',
    country: 'Canada',
    year: 2015,
  },
];

export function MasterVersions({
  title,
  coverUrl,
  vi,
}: {
  title: string;
  coverUrl?: string;
  vi: boolean;
}) {
  const [compact, setCompact] = useState(false);
  const [ascending, setAscending] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const sorted = versions
    .map((version, index) => ({ ...version, index }))
    .sort((a, b) => (ascending ? a.year - b.year : b.year - a.year));
  return (
    <section className={styles.section} aria-labelledby="versions-title">
      <div className={styles.heading}>
        <h2 id="versions-title">
          {vi ? 'Phiên bản' : 'Versions'} <span>({versions.length})</span>
        </h2>
        <button type="button" disabled title={vi ? 'Tính năng đang phát triển' : 'Coming soon'}>
          {vi ? 'Thêm vào danh sách mong muốn' : 'Add to Wantlist'}
        </button>
      </div>
      <div className={styles.controls}>
        <span>{vi ? 'Tiêu đề, định dạng' : 'Title, Format'}</span>
        <span>{vi ? 'Hãng đĩa – Mã catalog' : 'Label – Catalog Number'}</span>
        <span>{vi ? 'Quốc gia' : 'Country'}</span>
        <button type="button" onClick={() => setAscending(!ascending)}>
          {vi ? 'Năm' : 'Year'} {ascending ? '↑' : '↓'}
        </button>
        <button
          type="button"
          onClick={() => setCompact(!compact)}
          aria-label={
            compact ? (vi ? 'Dạng danh sách' : 'List view') : vi ? 'Dạng thu gọn' : 'Compact view'
          }
        >
          {compact ? '☰' : '▦'}
        </button>
      </div>
      <div className={styles.rows}>
        {sorted.map((item) => (
          <article key={item.index} className={styles.row}>
            <div className={styles.rowMain}>
              <div className={styles.title}>
                {!compact && coverUrl && <img src={coverUrl} alt="" loading="lazy" />}
                <div>
                  <strong>{title}</strong>
                  <div>{item.format}</div>
                </div>
              </div>
              <div className={styles.labels}>
                {item.label}
                <br />
                <span>{item.catalog}</span>
              </div>
              <span>{item.country}</span>
              <span>{item.year}</span>
              <button
                className={styles.expand}
                type="button"
                aria-expanded={open === item.index}
                aria-label={`${open === item.index ? (vi ? 'Thu gọn' : 'Collapse') : vi ? 'Xem chi tiết' : 'Show details'} ${item.format}`}
                onClick={() => setOpen(open === item.index ? null : item.index)}
              >
                {open === item.index ? '⌃' : '⌄'}
              </button>
            </div>
            {open === item.index && (
              <div className={styles.details}>
                {vi ? 'Định dạng' : 'Format'}: {item.format} · {vi ? 'Hãng đĩa' : 'Label'}:{' '}
                {item.label} · {vi ? 'Mã catalog' : 'Catalog number'}: {item.catalog}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
