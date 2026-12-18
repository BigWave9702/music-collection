'use client';
import type { ReactNode } from 'react';
import styles from './auth.module.css';
import { ThemeToggle } from './theme-provider';
import { LanguageToggle, useLanguage } from './language-provider';
import { BrandMark as SharedBrandMark } from './brand-mark';

export function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  return (
    <main className={styles.layout}>
      <aside className={styles.welcome}>
        <div className={styles.welcomeContent}>
          <h1>
            {t('Welcome to')}
            <br />
            MCollection
          </h1>
          <p>
            {t(
              'Khám phá âm nhạc, lưu giữ những album yêu thích và xây dựng bộ sưu tập mang dấu ấn của riêng bạn.',
            )}
          </p>
        </div>
      </aside>
      <section className={styles.content}>
        <div className={styles.themeControl}>
          <LanguageToggle />
          <ThemeToggle />
        </div>
        <div className={styles.panel}>{children}</div>
      </section>
    </main>
  );
}
export function BrandMark() {
  return <SharedBrandMark className={styles.logo} />;
}
export function SocialButtons({ mode }: { mode: 'sign in' | 'sign up' }) {
  const { t } = useLanguage();
  return (
    <>
      <div className={styles.social}>
        <button type="button" disabled title={t('Chưa hỗ trợ đăng nhập Google')}>
          <span className={styles.google}>G</span> Google
        </button>
      </div>
      <div className={styles.divider}>
        <span>{t(mode === 'sign in' ? 'or sign in with' : 'or sign up with')}</span>
      </div>
    </>
  );
}
