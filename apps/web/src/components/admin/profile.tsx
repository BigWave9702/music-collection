'use client';
import { Input, Button, Select } from '../ui/controls';
import { DatePicker } from '../ui/date-picker';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../language-provider';
import styles from './profile.module.css';
import { ProfileImageEditor } from './profile-image-editor';
import { NotificationPreferences } from './notification-preferences';
import { ContentSkeleton } from './content-skeleton';
import { AddressPanel } from './address-panel';

type ProfileData = {
  displayName: string;
  email: string;
  gender: string | null;
  dateOfBirth: string | null;
  phone: string | null;
  socialUrl: string | null;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
};
const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
const sample: ProfileData = {
  displayName: 'Jonathan Deo',
  email: 'jonathan@example.com',
  gender: null,
  dateOfBirth: null,
  phone: null,
  socialUrl: null,
};
const normalize = (p: ProfileData): ProfileData => ({
  ...p,
  dateOfBirth: p.dateOfBirth?.slice(0, 10) ?? null,
});
export function Profile({
  user,
  onAccountChange,
}: {
  user?: { displayName: string; email: string };
  onAccountChange?: (profile: ProfileData) => void;
}) {
  const { language } = useLanguage();
  const router = useRouter();
  const vi = language === 'vi';
  const [profile, setProfile] = useState<ProfileData>(user ? { ...sample, ...user } : sample);
  const [draft, setDraft] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(Boolean(user));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    fetch(`${base}/profile/me`, {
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
        const data = normalize((await response.json()).profile);
        setProfile(data);
        setDraft(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('load');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [user, router]);
  const name = profile.displayName;
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
  const set = (field: keyof ProfileData, value: string) =>
    setDraft((current) => ({ ...current, [field]: value || null }));
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!editing || busy) return;
    setError('');
    setSuccess(false);
    const nameValue = draft.displayName?.trim() ?? '';
    if (!nameValue || nameValue.length > 100) {
      setError('name');
      return;
    }
    if (
      draft.dateOfBirth &&
      (Number.isNaN(Date.parse(`${draft.dateOfBirth}T00:00:00Z`)) ||
        draft.dateOfBirth > new Date().toISOString().slice(0, 10))
    ) {
      setError('date');
      return;
    }
    if (draft.phone && !/^\+?[0-9]{7,15}$/.test(draft.phone)) {
      setError('phone');
      return;
    }
    if (draft.socialUrl) {
      try {
        if (!['http:', 'https:'].includes(new URL(draft.socialUrl).protocol)) throw new Error();
      } catch {
        setError('url');
        return;
      }
    }
    setBusy(true);
    try {
      const response = await fetch(`${base}/profile/me`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: nameValue,
          gender: draft.gender,
          dateOfBirth: draft.dateOfBirth,
          phone: draft.phone,
          socialUrl: draft.socialUrl,
        }),
      });
      if (response.status === 401) {
        router.replace('/login');
        return;
      }
      if (!response.ok) throw new Error();
      const updated = normalize((await response.json()).profile);
      setProfile(updated);
      setDraft(updated);
      onAccountChange?.(updated);
      setEditing(false);
      setSuccess(true);
      router.refresh();
    } catch {
      setError('save');
    } finally {
      setBusy(false);
    }
  }
  const errorText: Record<string, string> = {
    name: vi ? 'Họ và tên phải có từ 1 đến 100 ký tự.' : 'Name must be 1–100 characters.',
    date: vi ? 'Ngày sinh không hợp lệ.' : 'Invalid date of birth.',
    phone: vi
      ? 'Số điện thoại gồm 7–15 chữ số, có thể bắt đầu bằng +.'
      : 'Phone must contain 7–15 digits and may start with +.',
    url: vi ? 'Liên kết phải bắt đầu bằng http:// hoặc https://.' : 'Use an HTTP or HTTPS URL.',
    load: vi
      ? 'Không thể tải hồ sơ. Vui lòng tải lại trang.'
      : 'Could not load profile. Please reload.',
    save: vi
      ? 'Không thể lưu hồ sơ. Vui lòng thử lại.'
      : 'Could not save profile. Please try again.',
  };
  const updateImages = (value: { avatarUrl?: string | null; bannerUrl?: string | null }) => {
    setProfile((current) => ({ ...current, ...value }));
    setDraft((current) => ({ ...current, ...value }));
    onAccountChange?.({ ...profile, ...value });
  };
  if (loading) return <ContentSkeleton kind="profile" vi={vi} />;
  return (
    <div className={styles.profile} data-profile-content>
      <ProfileImageEditor
        kind="banner"
        url={profile.bannerUrl}
        enabled={!!user && !loading && error !== 'load'}
        vi={vi}
        onSaved={updateImages}
      />
      <div className={styles.content}>
        <div className={styles.profileHeader}>
          <section className={styles.identity}>
            <ProfileImageEditor
              kind="avatar"
              url={profile.avatarUrl}
              initials={initials}
              enabled={!!user && !loading && error !== 'load'}
              vi={vi}
              onSaved={updateImages}
            />
            <div className={styles.identityText}>
              <h1>{name}</h1>
              <p>
                {user
                  ? vi
                    ? 'Quản trị viên'
                    : 'Administrator'
                  : vi
                    ? 'Tài khoản mẫu'
                    : 'Sample account'}
              </p>
            </div>
          </section>
          <section className={styles.preferences}>
            <NotificationPreferences enabled={!!user} vi={vi} />
          </section>
        </div>
        <div className={styles.columns}>
          <section className={styles.column}>
            <div className={styles.heading}>
              <h2>{vi ? 'Thông tin hồ sơ' : 'Profile information'}</h2>
              <div className={styles.actions}>
                {editing ? (
                  <>
                    <Button
                      key="save-profile"
                      type="submit"
                      variant="primary"
                      form="profile-information-form"
                      disabled={busy}
                    >
                      {busy ? (vi ? 'Đang lưu…' : 'Saving…') : vi ? 'Lưu thay đổi' : 'Save changes'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={busy}
                      onClick={() => {
                        setDraft(profile);
                        setEditing(false);
                        setError('');
                      }}
                    >
                      {vi ? 'Hủy' : 'Cancel'}
                    </Button>
                  </>
                ) : (
                  <Button
                    key="edit-profile"
                    type="button"
                    variant="outline"
                    disabled={!user || loading || busy || error === 'load'}
                    onClick={(event) => {
                      event.preventDefault();
                      setDraft(profile);
                      setEditing(true);
                      setSuccess(false);
                      setError('');
                    }}
                  >
                    {vi ? 'Ch\u1ec9nh s\u1eeda' : 'Edit'}
                  </Button>
                )}
              </div>
            </div>
            <p className={styles.description}>
              {vi
                ? 'Thông tin tài khoản MCollection của bạn.'
                : 'Your MCollection account information.'}
            </p>
            {loading && <p role="status">{vi ? 'Đang tải hồ sơ…' : 'Loading profile…'}</p>}
            {error && (
              <p className={styles.formError} role="alert">
                {errorText[error]}
              </p>
            )}
            {success && (
              <p className={styles.formSuccess} role="status">
                {vi ? 'Đã cập nhật hồ sơ.' : 'Profile updated.'}
              </p>
            )}
            <form id="profile-information-form" onSubmit={save}>
              <div className={styles.fields}>
                <label>
                  {vi ? 'Họ và tên' : 'Full name'}
                  <Input
                    value={draft.displayName ?? ''}
                    onChange={(e) => set('displayName', e.target.value)}
                    readOnly={!editing}
                    className={!editing ? styles.readOnlyValue : undefined}
                    maxLength={100}
                  />
                </label>
                <label>
                  Email
                  <Input
                    type="email"
                    value={draft.email}
                    readOnly
                    className={styles.readOnlyValue}
                  />
                </label>
                <label>
                  {vi ? 'Giới tính' : 'Gender'}
                  <Select
                    value={draft.gender ?? ''}
                    disabled={!editing}
                    onChange={(e) => set('gender', e.target.value)}
                  >
                    <option value="">{vi ? 'Chưa cập nhật' : 'Not provided'}</option>
                    <option value="male">{vi ? 'Nam' : 'Male'}</option>
                    <option value="female">{vi ? 'Nữ' : 'Female'}</option>
                    <option value="other">{vi ? 'Khác' : 'Other'}</option>
                  </Select>
                </label>
                <label>
                  {vi ? 'Ngày sinh' : 'Date of birth'}
                  <DatePicker
                    value={draft.dateOfBirth ?? ''}
                    disabled={!editing}
                    onChange={(value) => set('dateOfBirth', value)}
                    max={new Date().toISOString().slice(0, 10)}
                  />
                </label>
                <label>
                  {vi ? 'Điện thoại' : 'Phone'}
                  <Input
                    type="tel"
                    value={draft.phone ?? ''}
                    disabled={!editing}
                    onChange={(e) => set('phone', e.target.value)}
                  />
                </label>
                <label>
                  {vi ? 'Liên kết mạng xã hội' : 'Social link'}
                  <Input
                    type="url"
                    value={draft.socialUrl ?? ''}
                    placeholder="https://"
                    disabled={!editing}
                    maxLength={500}
                    onChange={(e) => set('socialUrl', e.target.value)}
                  />
                </label>
              </div>
            </form>
            {user && (
              <AddressPanel
                vi={vi}
                account={{ displayName: profile.displayName, phone: profile.phone }}
              />
            )}
            {!user && (
              <p className={styles.note}>
                {vi
                  ? 'Đây là tài khoản mẫu, không thể chỉnh sửa.'
                  : 'Sample account; editing is unavailable.'}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
export function PersonalCollections() {
  const { language } = useLanguage();
  const vi = language === 'vi';
  return (
    <div className={styles.profile}>
      <section className={styles.collectionsPage}>
        <h1>{vi ? 'Bộ sưu tập của tôi' : 'My collections'}</h1>
        <p>{vi ? 'Những bộ sưu tập âm nhạc của bạn' : 'Your music collections'}</p>
        <div className={styles.empty}>
          {vi
            ? 'Chưa có dữ liệu bộ sưu tập được kết nối.'
            : 'Collection data is not connected yet.'}
        </div>
      </section>
    </div>
  );
}
