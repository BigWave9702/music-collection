'use client';
import { Button } from './ui/controls';

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import styles from './auth.module.css';
import { ThemeToggle } from './theme-provider';
import { LanguageToggle, useLanguage } from './language-provider';
import { BrandMark as SharedBrandMark } from './brand-mark';

export function AuthLayout({
  children,
  showThemeToggle = true,
}: {
  children: ReactNode;
  showThemeToggle?: boolean;
}) {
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
          {showThemeToggle && <ThemeToggle />}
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
  const { t, language } = useLanguage();
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${base}/auth/google/status`, { cache: 'no-store', signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setGoogleEnabled(data?.enabled === true))
      .catch(() => {});
    return () => controller.abort();
  }, [base]);
  return (
    <>
      <div className={styles.social}>
        <Button
          type="button"
          disabled={!googleEnabled}
          title={
            !googleEnabled
              ? language === 'vi'
                ? 'Đăng nhập Google chưa được cấu hình'
                : 'Google sign-in is not configured'
              : undefined
          }
          onClick={() => {
            window.location.href = `${base}/auth/google/start`;
          }}
        >
          <span className={styles.google}>G</span> Google
        </Button>
      </div>
      <div className={styles.divider}>
        <span>{t(mode === 'sign in' ? 'or log in with' : 'or sign up with')}</span>
      </div>
    </>
  );
}
