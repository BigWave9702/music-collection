'use client';
import { Input, Button, Select } from './ui/controls';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from './language-provider';
import styles from './account-sessions.module.css';

type User = { id: string; displayName: string; email: string; roles: string[] };
type Session = {
  id: string;
  deviceLabel: string | null;
  platform: string | null;
  createdAt: string;
  lastSeenAt: string | null;
  expiresAt: string;
  current: boolean;
  status: 'current' | 'active' | 'expired';
};
const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
type DeviceType = 'desktop' | 'mobile' | 'unknown';
function deviceType(session: Session): DeviceType {
  const value = `${session.platform ?? ''} ${session.deviceLabel ?? ''}`.toLowerCase();
  if (/android|ios|iphone|ipad|mobile/.test(value)) return 'mobile';
  if (/windows|macos|linux/.test(value)) return 'desktop';
  return 'unknown';
}

export function AccountSessions({ embedded = false }: { embedded?: boolean }) {
  const router = useRouter();
  const { language } = useLanguage();
  const vi = language === 'vi';
  const [user, setUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const load = useCallback(async () => {
    try {
      const response = await fetch(`${base}/auth/me`, {
        credentials: 'include',
        cache: 'no-store',
      });
      if (response.status === 401) {
        router.replace('/login');
        return;
      }
      if (!response.ok) throw new Error();
      const data = await response.json();
      setUser(data.user);
      const list = await fetch(`${base}/auth/sessions`, {
        credentials: 'include',
        cache: 'no-store',
      });
      if (list.status === 401) {
        router.replace('/login');
        return;
      }
      if (!list.ok) throw new Error();
      setSessions((await list.json()).sessions);
      setError('');
    } catch {
      setError('network');
    } finally {
      setLoading(false);
    }
  }, [router]);
  useEffect(() => {
    void load();
  }, [load]);
  async function logout() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`${base}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) throw new Error();
      router.replace('/login');
      router.refresh();
    } catch {
      setError('network');
      setBusy(false);
    }
  }
  async function revoke(session: Session) {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`${base}/auth/sessions/${session.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (response.status === 401) {
        router.replace('/login');
        return;
      }
      if (!response.ok) throw new Error();
      if (session.current) {
        router.replace('/login');
        router.refresh();
        return;
      }
      await load();
    } catch {
      setError('network');
    } finally {
      setBusy(false);
    }
  }
  async function revokeOthers() {
    if (
      !window.confirm(
        vi
          ? 'Đăng xuất tất cả thiết bị khác? Phiên hiện tại sẽ được giữ lại.'
          : 'Sign out all other devices? Your current session will remain active.',
      )
    )
      return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`${base}/auth/sessions/revoke-others`, {
        method: 'POST',
        credentials: 'include',
      });
      if (response.status === 401) {
        router.replace('/login');
        return;
      }
      if (!response.ok) throw new Error();
      await load();
    } catch {
      setError('network');
    } finally {
      setBusy(false);
    }
  }
  const typeLabel = (type: DeviceType) =>
    type === 'desktop'
      ? vi
        ? 'Máy tính'
        : 'Computer'
      : type === 'mobile'
        ? vi
          ? 'Di động'
          : 'Mobile'
        : vi
          ? 'Chưa xác định'
          : 'Unknown';
  const filtered = sessions.filter((session) => {
    const type = deviceType(session);
    const text =
      `${session.deviceLabel ?? ''} ${session.platform ?? ''} ${typeLabel(type)}`.toLocaleLowerCase();
    return (
      text.includes(query.trim().toLocaleLowerCase()) &&
      (typeFilter === 'all' || typeFilter === type) &&
      (statusFilter === 'all' || statusFilter === session.status)
    );
  });
  return (
    <main className={embedded ? styles.embedded : styles.page}>
      <section className={styles.card}>
        <h1>
          {embedded
            ? vi
              ? 'Phiên và thiết bị'
              : 'Sessions and devices'
            : vi
              ? 'Tài khoản MCollection'
              : 'MCollection account'}
        </h1>
        {loading && <p>{vi ? 'Đang tải…' : 'Loading…'}</p>}
        {error && (
          <p className={styles.error} role="alert">
            {vi
              ? 'Không thể kết nối máy chủ. Vui lòng thử lại.'
              : 'Unable to connect. Please try again.'}{' '}
            <Button type="button" onClick={() => void load()}>
              {vi ? 'Thử lại' : 'Retry'}
            </Button>
          </p>
        )}
        {user && (
          <>
            {!embedded && (
              <>
                <p>
                  {vi ? 'Xin chào' : 'Welcome'}, <strong>{user.displayName}</strong>
                </p>
                <p>{user.email}</p>
                <p>
                  {vi ? 'Vai trò' : 'Roles'}: {user.roles.join(', ')}
                </p>
                {user.roles.some((role) => role.toLowerCase() === 'admin') ? (
                  <p>
                    {vi
                      ? 'Tài khoản có quyền quản trị. Dữ liệu trên dashboard hiện là dữ liệu mẫu.'
                      : 'This account has administrator access. Dashboard data is currently sample data.'}{' '}
                    <Link href="/admin/dashboard">{vi ? 'Mở trang quản trị' : 'Open admin'}</Link>
                  </p>
                ) : (
                  <p>
                    {vi
                      ? 'Tài khoản này chưa có quyền truy cập khu vực quản trị.'
                      : 'This account does not have administrator access.'}
                  </p>
                )}
              </>
            )}
            {!embedded && <h2>{vi ? 'Phiên và thiết bị' : 'Sessions and devices'}</h2>}
            <div className={styles.toolbar}>
              <label className={styles.search}>
                <span>{vi ? 'Tìm kiếm thiết bị' : 'Search devices'}</span>
                <Input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={
                    vi ? 'Tìm theo thiết bị, trình duyệt...' : 'Search device or browser...'
                  }
                />
              </label>
              <label>
                <span>{vi ? 'Loại thiết bị' : 'Device type'}</span>
                <Select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                  <option value="all">{vi ? 'Tất cả' : 'All'}</option>
                  <option value="desktop">{typeLabel('desktop')}</option>
                  <option value="mobile">{typeLabel('mobile')}</option>
                  <option value="unknown">{typeLabel('unknown')}</option>
                </Select>
              </label>
              <label>
                <span>{vi ? 'Trạng thái' : 'Status'}</span>
                <Select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option value="all">{vi ? 'Tất cả' : 'All'}</option>
                  <option value="current">{vi ? 'Phiên hiện tại' : 'Current session'}</option>
                  <option value="active">{vi ? 'Còn hiệu lực' : 'Active'}</option>
                  <option value="expired">{vi ? 'Hết hạn' : 'Expired'}</option>
                </Select>
              </label>
              <Button
                type="button"
                className={styles.revokeOthers}
                disabled={busy || !sessions.some((session) => session.status === 'active')}
                onClick={() => void revokeOthers()}
              >
                {vi ? 'Đăng xuất tất cả thiết bị khác' : 'Sign out all other devices'}
              </Button>
            </div>
            <p className={styles.hint}>
              {vi
                ? 'Danh sách gồm các phiên còn hiệu lực và đã hết hạn; thời gian hoạt động gần nhất không phản ánh trạng thái trực tuyến theo thời gian thực.'
                : 'The list includes active and expired sessions; last activity does not indicate real-time online status.'}
            </p>
            <div className={styles.tableWrap}>
              <table className={styles.sessions}>
                <thead>
                  <tr>
                    <th scope="col">{vi ? 'Loại thiết bị' : 'Device type'}</th>
                    <th scope="col">{vi ? 'Nền tảng' : 'Platform'}</th>
                    <th scope="col">{vi ? 'Thiết bị' : 'Device'}</th>
                    <th scope="col">{vi ? 'Đăng nhập' : 'Signed in'}</th>
                    <th scope="col">{vi ? 'Hết hạn' : 'Expires'}</th>
                    <th scope="col">{vi ? 'Hoạt động gần nhất' : 'Last activity'}</th>
                    <th scope="col">{vi ? 'Trạng thái' : 'Status'}</th>
                    <th scope="col">{vi ? 'Thao tác' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length ? (
                    filtered.map((session) => (
                      <tr key={session.id}>
                        <td>{typeLabel(deviceType(session))}</td>
                        <td>{session.platform ?? 'Web'}</td>
                        <td>
                          {session.deviceLabel ?? (vi ? 'Không có thông tin' : 'Unknown device')}
                        </td>
                        <td>
                          {new Date(session.createdAt).toLocaleString(vi ? 'vi-VN' : 'en-GB')}
                        </td>
                        <td>
                          {new Date(session.expiresAt).toLocaleString(vi ? 'vi-VN' : 'en-GB')}
                        </td>
                        <td>
                          {session.lastSeenAt
                            ? new Date(session.lastSeenAt).toLocaleString(vi ? 'vi-VN' : 'en-GB')
                            : vi
                              ? 'Chưa có dữ liệu'
                              : 'No activity recorded'}
                        </td>
                        <td>
                          {session.status === 'current' ? (
                            <span className={styles.current}>
                              {vi ? 'Phiên hiện tại' : 'Current session'}
                            </span>
                          ) : session.status === 'expired' ? (
                            <span className={styles.expired}>{vi ? 'Hết hạn' : 'Expired'}</span>
                          ) : vi ? (
                            'Còn hiệu lực'
                          ) : (
                            'Active'
                          )}
                        </td>
                        <td>
                          {session.status === 'expired' ? (
                            '—'
                          ) : (
                            <Button
                              type="button"
                              disabled={busy}
                              onClick={() => void revoke(session)}
                              aria-label={
                                vi
                                  ? 'Thu hồi phiên ' +
                                    (session.deviceLabel ?? session.platform ?? 'thiết bị')
                                  : 'Revoke ' +
                                    (session.deviceLabel ?? session.platform ?? 'device') +
                                    ' session'
                              }
                            >
                              {vi ? 'Thu hồi' : 'Revoke'}
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className={styles.empty}>
                        {vi ? 'Không tìm thấy phiên phù hợp.' : 'No matching sessions found.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {!embedded && (
              <Button
                type="button"
                className={styles.logout}
                disabled={busy}
                onClick={() => void logout()}
              >
                {vi ? 'Đăng xuất' : 'Log out'}
              </Button>
            )}
          </>
        )}
      </section>
    </main>
  );
}
