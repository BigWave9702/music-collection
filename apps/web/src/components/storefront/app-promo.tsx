'use client';

import { useLanguage } from '../language-provider';
import styles from './app-promo.module.css';

export function AppPromo() {
  const { language } = useLanguage();
  const vi = language === 'vi';

  return (
    <section className={styles.section} aria-labelledby="app-promo-title">
      <div className={styles.content}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>MCOLLECTION APP</p>
          <h2 id="app-promo-title">
            {vi
              ? 'Âm nhạc và bộ sưu tập của bạn, trong một ứng dụng.'
              : 'Your music and collection, all in one app.'}
          </h2>
          <p className={styles.description}>
            {vi
              ? 'Mang bộ sưu tập yêu thích theo bạn mọi lúc, mọi nơi.'
              : 'Take your favorite collection with you, wherever you go.'}
          </p>
          <div
            className={styles.stores}
            aria-label={vi ? 'Ứng dụng sắp ra mắt' : 'App coming soon'}
          >
            <div className={styles.badge}>
              <span aria-hidden="true" className={styles.apple}>
                ♫
              </span>
              <span>
                <small>{vi ? 'Sắp có trên' : 'Coming soon on'}</small>
                <strong>App Store</strong>
              </span>
            </div>
            <div className={styles.badge}>
              <span aria-hidden="true" className={styles.play}>
                ▶
              </span>
              <span>
                <small>{vi ? 'Sắp có trên' : 'Coming soon on'}</small>
                <strong>Google Play</strong>
              </span>
            </div>
          </div>
        </div>
        <div className={styles.visual} aria-hidden="true" />
      </div>
    </section>
  );
}
