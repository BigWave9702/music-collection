'use client';

import { usePathname } from 'next/navigation';
import { ContentSkeleton } from '../../../../components/admin/content-skeleton';
import { useLanguage } from '../../../../components/language-provider';
import styles from '../../../../components/admin/content-skeleton.module.css';

export default function LoadingAccountPage() {
  const pathname = usePathname();
  const { language } = useLanguage();
  const vi = language === 'vi';
  if (pathname.endsWith('/info')) return <ContentSkeleton kind="profile" vi={vi} />;
  if (pathname.endsWith('/sessions'))
    return (
      <div className={styles.routeSessions}>
        <div className={styles.card}>
          <ContentSkeleton kind="sessions" vi={vi} />
        </div>
      </div>
    );
  return <ContentSkeleton kind="security" vi={vi} />;
}
