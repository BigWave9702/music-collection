'use client';

import { useContext, useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../language-provider';
import { Button, Input, Select } from '../ui/controls';
import { DatePicker } from '../ui/date-picker';
import { AccountProfileUpdateContext } from './dashboard';
import { ContentSkeleton } from './content-skeleton';
import { AddressPanel } from './address-panel';
import styles from './user-details-page.module.css';

type UserProfile = {
  id: string;
  displayName: string;
  email: string;
  gender: string | null;
  dateOfBirth: string | null;
  country: string | null;
  phone: string | null;
  socialUrl: string | null;
  avatarUrl: string | null;
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  createdAt: string;
  roles: { code: string; displayName: string }[];
};
type Draft = {
  displayName: string;
  gender: string;
  dateOfBirth: string;
  country: string;
  phone: string;
  socialUrl: string;
};
const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
const toDraft = (user: UserProfile): Draft => ({
  displayName: user.displayName,
  gender: user.gender ?? '',
  dateOfBirth: user.dateOfBirth?.slice(0, 10) ?? '',
  country: user.country ?? '',
  phone: user.phone ?? '',
  socialUrl: user.socialUrl ?? '',
});

export function UserDetailsPage({
  id,
  editing,
  showSaved = false,
}: {
  id: string;
  editing: boolean;
  showSaved?: boolean;
}) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const router = useRouter();
  const updateAccount = useContext(AccountProfileUpdateContext);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [addressEditing, setAddressEditing] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const detailPath = `/admin/users/${encodeURIComponent(id)}`;
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${api}/users/${encodeURIComponent(id)}`, {
          credentials: 'include',
          cache: 'no-store',
          signal: controller.signal,
        });
        if (response.status === 401) {
          router.replace('/login');
          return;
        }
        if (!response.ok)
          throw new Error(
            response.status === 403 ? 'forbidden' : response.status === 404 ? 'missing' : 'load',
          );
        const data: { user: UserProfile } = await response.json();
        if (!controller.signal.aborted) {
          setUser(data.user);
          setDraft(toDraft(data.user));
        }
      } catch (reason) {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'load');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [id, retry, router]);
  function set(field: keyof Draft, value: string) {
    setDraft((current) => (current ? { ...current, [field]: value } : current));
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !draft || !user || busy || addressEditing) return;
    const name = draft.displayName.trim();
    if (!name || name.length > 100) {
      setError('name');
      return;
    }
    if (draft.dateOfBirth) {
      const date = new Date(`${draft.dateOfBirth}T00:00:00.000Z`);
      if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== draft.dateOfBirth ||
        draft.dateOfBirth > new Date().toISOString().slice(0, 10)
      ) {
        setError('date');
        return;
      }
    }
    if (draft.phone && !/^\+?[0-9]{7,15}$/.test(draft.phone)) {
      setError('phone');
      return;
    }
    if (draft.socialUrl) {
      try {
        const url = new URL(draft.socialUrl);
        if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) throw new Error();
      } catch {
        setError('url');
        return;
      }
    }
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`${api}/users/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: name,
          gender: draft.gender || null,
          dateOfBirth: draft.dateOfBirth || null,
          phone: draft.phone || null,
          socialUrl: draft.socialUrl || null,
        }),
      });
      if (response.status === 401) {
        router.replace('/login');
        return;
      }
      if (!response.ok)
        throw new Error(
          response.status === 403 ? 'forbidden' : response.status === 404 ? 'missing' : 'save',
        );
      const data: { profile: Pick<UserProfile, 'displayName' | 'email' | 'avatarUrl'> } =
        await response.json();
      updateAccount?.(data.profile);
      router.replace(`${detailPath}?updated=1`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'save');
    } finally {
      setBusy(false);
    }
  }
  const labels = vi
    ? { ACTIVE: 'Hoạt động', SUSPENDED: 'Tạm khóa', DELETED: 'Đã xóa' }
    : { ACTIVE: 'Active', SUSPENDED: 'Suspended', DELETED: 'Deleted' };
  const messages: Record<string, string> = {
    name: vi ? 'Họ và tên phải có từ 1 đến 100 ký tự.' : 'Name must contain 1–100 characters.',
    date: vi ? 'Ngày sinh không hợp lệ.' : 'Invalid date of birth.',
    country: vi
      ? 'Quốc gia cần có mã 2 chữ cái, ví dụ VN.'
      : 'Use a two-letter country code, e.g. VN.',
    phone: vi
      ? 'Điện thoại phải có 7–15 chữ số, có thể bắt đầu bằng +.'
      : 'Phone must contain 7–15 digits and may start with +.',
    url: vi ? 'Liên kết phải bắt đầu bằng http:// hoặc https://.' : 'Use an HTTP or HTTPS link.',
    forbidden: vi
      ? 'Bạn không có quyền thực hiện thao tác này.'
      : 'You do not have permission to perform this action.',
    missing: vi ? 'Không tìm thấy người dùng.' : 'User not found.',
    load: vi ? 'Không thể tải thông tin người dùng.' : 'Unable to load user details.',
    save: vi
      ? 'Không thể lưu thông tin. Vui lòng thử lại.'
      : 'Unable to save changes. Please try again.',
  };
  const empty = vi ? 'Chưa cập nhật' : 'Not provided';
  if (loading) return <ContentSkeleton kind="security" vi={vi} />;
  return (
    <div className={styles.page}>
      <section className={styles.card}>
        <div className={styles.header}>
          <h1>
            {editing
              ? vi
                ? 'Chỉnh sửa người dùng'
                : 'Edit user'
              : vi
                ? 'Chi tiết người dùng'
                : 'User details'}
          </h1>
          <Button type="button" variant="outline" onClick={() => router.push('/admin/users')}>
            {vi ? 'Danh sách người dùng' : 'User list'}
          </Button>
        </div>
        {!user || !draft ? (
          <div role="alert">
            <p className={styles.error}>{messages[error] ?? messages.load}</p>
            <Button type="button" variant="outline" onClick={() => setRetry((value) => value + 1)}>
              {vi ? 'Thử lại' : 'Retry'}
            </Button>
          </div>
        ) : (
          <>
            <div className={styles.identity}>
              <span className={styles.avatar}>
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="" />
                ) : (
                  user.displayName.trim().slice(0, 1).toUpperCase()
                )}
              </span>
              <div>
                <strong>{user.displayName}</strong>
                <div className={styles.muted}>{user.email}</div>
              </div>
            </div>
            <div className={styles.summary}>
              <div>
                <strong>{vi ? 'Vai trò' : 'Roles'}:</strong>{' '}
                {user.roles.map((role) => role.displayName).join(', ') || '—'}
              </div>
              <div>
                <strong>{vi ? 'Trạng thái' : 'Status'}:</strong> {labels[user.status]}
              </div>
              <div>
                <strong>{vi ? 'Ngày tạo' : 'Created'}:</strong>{' '}
                {new Intl.DateTimeFormat(vi ? 'vi-VN' : 'en-GB', {
                  dateStyle: 'short',
                  timeStyle: 'short',
                }).format(new Date(user.createdAt))}
              </div>
            </div>
            <div className={styles.profileHeading}>
              <h2>{vi ? 'Thông tin hồ sơ' : 'Profile information'}</h2>
              <div className={styles.actions}>
                {editing ? (
                  <>
                    <Button
                      type="submit"
                      form="user-profile-form"
                      variant="primary"
                      disabled={busy || addressEditing}
                      aria-busy={busy}
                    >
                      {busy
                        ? vi
                          ? 'Đang lưu...'
                          : 'Saving...'
                        : vi
                          ? 'Lưu thay đổi'
                          : 'Save changes'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={busy}
                      onClick={() => router.push(detailPath)}
                    >
                      {vi ? 'Hủy' : 'Cancel'}
                    </Button>
                  </>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push(`${detailPath}/edit`)}
                  >
                    {vi ? 'Chỉnh sửa' : 'Edit'}
                  </Button>
                )}
              </div>
            </div>
            <p className={styles.description}>
              {vi
                ? 'Thông tin tài khoản MCollection của người dùng.'
                : 'The user’s MCollection account information.'}
            </p>
            {showSaved && !editing && (
              <p className={styles.success} role="status">
                {vi ? 'Đã cập nhật thông tin người dùng.' : 'User details updated.'}
              </p>
            )}
            <form
              id="user-profile-form"
              className={styles.form}
              onSubmit={(event) => void save(event)}
              noValidate
            >
              <label>
                {vi ? 'Họ và tên' : 'Full name'}
                <Input
                  value={draft.displayName}
                  maxLength={100}
                  readOnly={!editing}
                  disabled={busy}
                  onChange={(event) => set('displayName', event.target.value)}
                  aria-invalid={error === 'name'}
                />
              </label>
              <label>
                Email
                <Input value={user.email} readOnly />
              </label>
              <label>
                {vi ? 'Giới tính' : 'Gender'}
                <Select
                  value={draft.gender}
                  disabled={!editing || busy}
                  onChange={(event) => set('gender', event.target.value)}
                >
                  <option value="">{empty}</option>
                  <option value="male">{vi ? 'Nam' : 'Male'}</option>
                  <option value="female">{vi ? 'Nữ' : 'Female'}</option>
                  <option value="other">{vi ? 'Khác' : 'Other'}</option>
                </Select>
              </label>
              <label>
                {vi ? 'Ngày sinh' : 'Date of birth'}
                <DatePicker
                  value={draft.dateOfBirth}
                  max={new Date().toISOString().slice(0, 10)}
                  readOnly={!editing}
                  disabled={busy}
                  onChange={(value) => set('dateOfBirth', value)}
                  aria-invalid={error === 'date'}
                />
              </label>
              <label>
                {vi ? 'Điện thoại' : 'Phone'}
                <Input
                  type="tel"
                  value={draft.phone}
                  placeholder={!editing ? empty : undefined}
                  readOnly={!editing}
                  disabled={busy}
                  onChange={(event) => set('phone', event.target.value)}
                  aria-invalid={error === 'phone'}
                />
              </label>
              <label>
                {vi ? 'Liên kết mạng xã hội' : 'Social link'}
                <Input
                  type="url"
                  value={draft.socialUrl}
                  maxLength={500}
                  placeholder={!editing ? empty : undefined}
                  readOnly={!editing}
                  disabled={busy}
                  onChange={(event) => set('socialUrl', event.target.value)}
                  aria-invalid={error === 'url'}
                />
              </label>
              {editing && error && (
                <p className={styles.error} role="alert">
                  {messages[error] ?? messages.save}
                </p>
              )}
            </form>
            {editing && addressEditing && (
              <p className={styles.muted}>
                {vi
                  ? 'Hãy lưu hoặc hủy chỉnh sửa địa chỉ trước khi lưu hồ sơ.'
                  : 'Save or cancel the address before saving the profile.'}
              </p>
            )}
            <AddressPanel
              vi={vi}
              userId={id}
              readOnly={!editing}
              onEditingChange={setAddressEditing}
              account={{ displayName: user.displayName, phone: user.phone }}
            />
          </>
        )}
      </section>
    </div>
  );
}
