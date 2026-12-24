'use client';
import { Input } from '../ui/controls';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './profile.module.css';
import { ContentSkeleton } from './content-skeleton';

type Key = 'emailOnFollow' | 'emailOnReply' | 'emailOnMention' | 'emailProductNews';
type Preferences = Record<Key, boolean>;
const initial: Preferences = {
  emailOnFollow: false,
  emailOnReply: false,
  emailOnMention: false,
  emailProductNews: false,
};
const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
export function NotificationPreferences({ enabled, vi }: { enabled: boolean; vi: boolean }) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [loading, setLoading] = useState(enabled);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetch(`${base}/profile/me/notification-preferences`, {
      credentials: 'include',
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace('/login');
          return;
        }
        if (!response.ok) throw new Error();
        setValues((await response.json()).preferences);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('load');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [enabled, router]);
  async function update(key: Key, checked: boolean) {
    if (saving) return;
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const response = await fetch(`${base}/profile/me/notification-preferences`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: checked }),
      });
      if (response.status === 401) {
        router.replace('/login');
        return;
      }
      if (!response.ok) throw new Error();
      setValues((await response.json()).preferences);
      setSaved(true);
    } catch {
      setError('save');
    } finally {
      setSaving(false);
    }
  }
  const items: { key: Key; label: string }[] = [
    {
      key: 'emailOnFollow',
      label: vi ? 'Email khi có người theo dõi' : 'Email when someone follows me',
    },
    { key: 'emailOnReply', label: vi ? 'Email khi có phản hồi' : 'Email when someone replies' },
    {
      key: 'emailOnMention',
      label: vi ? 'Email khi được nhắc đến' : 'Email when someone mentions me',
    },
    {
      key: 'emailProductNews',
      label: vi ? 'Tin tức và cập nhật sản phẩm' : 'Product news and updates',
    },
  ];
  if (loading) return <ContentSkeleton kind="preferences" vi={vi} />;
  return (
    <>
      <h2>{vi ? 'Cài đặt nền tảng' : 'Platform settings'}</h2>
      <h3>{vi ? 'THÔNG BÁO' : 'NOTIFICATIONS'}</h3>
      <div className={styles.preferenceGrid}>
        {items.map((item) => (
          <label className={styles.preference} key={item.key}>
            <Input
              type="checkbox"
              role="switch"
              checked={values[item.key]}
              disabled={!enabled || loading || saving || error === 'load'}
              onChange={(event) => void update(item.key, event.target.checked)}
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
      {loading && (
        <p className={styles.note} role="status">
          {vi ? 'Đang tải cài đặt…' : 'Loading preferences…'}
        </p>
      )}
      {saving && (
        <p className={styles.note} role="status">
          {vi ? 'Đang lưu…' : 'Saving…'}
        </p>
      )}
      {saved && !saving && (
        <p className={styles.formSuccess} role="status">
          {vi ? 'Đã lưu cài đặt.' : 'Preferences saved.'}
        </p>
      )}
      {error && (
        <p className={styles.formError} role="alert">
          {error === 'load'
            ? vi
              ? 'Không thể tải cài đặt. Vui lòng tải lại trang.'
              : 'Could not load preferences. Please reload.'
            : vi
              ? 'Không thể lưu cài đặt. Vui lòng thử lại.'
              : 'Could not save preferences. Please try again.'}
        </p>
      )}
      {!enabled && (
        <p className={styles.note}>
          {vi ? 'Tài khoản mẫu không thể chỉnh sửa.' : 'Preferences cannot be changed in preview.'}
        </p>
      )}
      <p className={styles.preferenceDescription}>
        {vi
          ? 'Các loại email này sẽ được gửi khi chức năng tương ứng được triển khai.'
          : 'These emails will be sent once the corresponding features are implemented.'}
      </p>
    </>
  );
}
