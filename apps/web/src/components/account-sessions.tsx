'use client';
import { Input, Button, Select } from './ui/controls';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from './language-provider';
import styles from './account-sessions.module.css';
import { ContentSkeleton } from './admin/content-skeleton';
import { DataTable, type Column } from './ui/data-table';

type User = { id: string; displayName: string; email: string; roles: string[] };
type Session = {
  id: string;
  deviceLabel: string | null;
  platform: string | null;
  createdAt: string;
  lastSeenAt: string | null;
  expiresAt: string;
  current: boolean;
  status: 'current' | 'active' | 'expired' | 'revoked';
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
  const [selectedSessions, setSelectedSessions] = useState<Session[]>([]);
  const load = useCallback(async () => {
    setLoading(true);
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
      setSelectedSessions([]);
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
  async function deleteSession(session: Session) {
    if (
      !window.confirm(
        vi
          ? 'Xóa vĩnh viễn phiên này khỏi lịch sử? Thao tác này không thể hoàn tác.'
          : 'Permanently delete this session from history? This cannot be undone.',
      )
    )
      return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`${base}/auth/sessions/${session.id}/history`, {
        method: 'DELETE',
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
  async function deleteSelected() {
    if (
      !selectedSessions.length ||
      selectedSessions.length > 100 ||
      selectedSessions.some(
        (session) => session.status !== 'expired' && session.status !== 'revoked',
      )
    )
      return;
    if (
      !window.confirm(
        vi
          ? `Xóa vĩnh viễn ${selectedSessions.length} phiên đã chọn? Thao tác này không thể hoàn tác.`
          : `Permanently delete ${selectedSessions.length} selected sessions? This cannot be undone.`,
      )
    )
      return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`${base}/auth/sessions/history/delete`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedSessions.map((session) => session.id) }),
      });
      if (response.status === 401) {
        router.replace('/login');
        return;
      }
      if (response.status === 409) {
        setError('selectionChanged');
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
  const formatDate = (value: string | null) =>
    value
      ? new Date(value).toLocaleString(vi ? 'vi-VN' : 'en-GB')
      : vi
        ? 'Chưa có dữ liệu'
        : 'No activity recorded';
  const columns: Column<Session>[] = [
    {
      key: 'type',
      header: vi ? 'Loại thiết bị' : 'Device type',
      render: (session) => typeLabel(deviceType(session)),
      sortValue: (session) => typeLabel(deviceType(session)),
      exportValue: (session) => typeLabel(deviceType(session)),
    },
    {
      key: 'platform',
      header: vi ? 'Nền tảng' : 'Platform',
      render: (session) => session.platform ?? 'Web',
      sortValue: (session) => session.platform ?? 'Web',
      exportValue: (session) => session.platform ?? 'Web',
    },
    {
      key: 'device',
      header: vi ? 'Thiết bị' : 'Device',
      render: (session) => session.deviceLabel ?? (vi ? 'Không có thông tin' : 'Unknown device'),
      sortValue: (session) => session.deviceLabel,
      exportValue: (session) => session.deviceLabel,
    },
    {
      key: 'created',
      header: vi ? 'Đăng nhập' : 'Signed in',
      render: (session) => formatDate(session.createdAt),
      sortValue: (session) => Date.parse(session.createdAt),
      exportValue: (session) => formatDate(session.createdAt),
    },
    {
      key: 'expires',
      header: vi ? 'Hết hạn' : 'Expires',
      render: (session) => formatDate(session.expiresAt),
      sortValue: (session) => Date.parse(session.expiresAt),
      exportValue: (session) => formatDate(session.expiresAt),
    },
    {
      key: 'seen',
      header: vi ? 'Hoạt động gần nhất' : 'Last activity',
      render: (session) => formatDate(session.lastSeenAt),
      sortValue: (session) => (session.lastSeenAt ? Date.parse(session.lastSeenAt) : null),
      exportValue: (session) => formatDate(session.lastSeenAt),
    },
    {
      key: 'status',
      header: vi ? 'Trạng thái' : 'Status',
      sortValue: (session) => session.status,
      exportValue: (session) =>
        ({
          current: vi ? 'Phiên hiện tại' : 'Current session',
          expired: vi ? 'Hết hạn' : 'Expired',
          revoked: vi ? 'Đã thu hồi' : 'Revoked',
          active: vi ? 'Còn hiệu lực' : 'Active',
        })[session.status],
      render: (session) =>
        session.status === 'current' ? (
          <span className={styles.current}>{vi ? 'Phiên hiện tại' : 'Current session'}</span>
        ) : session.status === 'expired' ? (
          <span className={styles.expired}>{vi ? 'Hết hạn' : 'Expired'}</span>
        ) : session.status === 'revoked' ? (
          <span className={styles.revoked}>{vi ? 'Đã thu hồi' : 'Revoked'}</span>
        ) : vi ? (
          'Còn hiệu lực'
        ) : (
          'Active'
        ),
    },
    {
      key: 'action',
      header: vi ? 'Thao tác' : 'Action',
      render: (session) =>
        session.status === 'expired' || session.status === 'revoked' ? (
          <Button
            type="button"
            className={styles.deleteSession}
            disabled={busy}
            onClick={() => void deleteSession(session)}
            aria-label={
              vi
                ? `Xóa phiên ${session.deviceLabel ?? 'thiết bị'}`
                : `Delete ${session.deviceLabel ?? 'device'} session`
            }
          >
            {vi ? 'Xóa phiên' : 'Delete session'}
          </Button>
        ) : (
          <Button
            type="button"
            className={styles.revokeSession}
            disabled={busy}
            onClick={() => void revoke(session)}
            aria-label={
              vi
                ? `Thu hồi phiên ${session.deviceLabel ?? session.platform ?? 'thiết bị'}`
                : `Revoke ${session.deviceLabel ?? session.platform ?? 'device'} session`
            }
          >
            {vi ? 'Thu hồi' : 'Revoke'}
          </Button>
        ),
    },
  ];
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
        {loading && <ContentSkeleton kind="sessions" vi={vi} />}
        {error && (
          <p className={styles.error} role="alert">
            {error === 'selectionChanged'
              ? vi
                ? 'Một số phiên không còn hợp lệ hoặc đã bị xóa. Vui lòng tải lại danh sách.'
                : 'Some sessions are no longer eligible or have been deleted. Reload the list.'
              : vi
                ? 'Không thể kết nối máy chủ. Vui lòng thử lại.'
                : 'Unable to connect. Please try again.'}{' '}
            <Button type="button" onClick={() => void load()}>
              {vi ? 'Thử lại' : 'Retry'}
            </Button>
          </p>
        )}
        {user && !loading && !error && (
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
            <div className={styles.infoNotice}>
              <span className={styles.infoIcon} aria-hidden="true">
                i
              </span>
              <p>
                {vi
                  ? 'Danh sách gồm cả phiên còn hiệu lực, hết hạn và đã thu hồi; thời gian hoạt động gần nhất không phản ánh trạng thái trực tuyến theo thời gian thực. Phiên hết hạn hoặc đã thu hồi sẽ tự xóa sau 7 ngày.'
                  : 'The list includes active, expired and revoked sessions; last activity does not indicate real-time online status. Expired or revoked sessions are automatically deleted after 7 days.'}
              </p>
            </div>
            {selectedSessions.some(
              (session) => session.status !== 'expired' && session.status !== 'revoked',
            ) && (
              <p className={styles.selectionHint}>
                {vi
                  ? 'Chỉ có thể xóa phiên hết hạn hoặc đã thu hồi. Hãy bỏ chọn phiên còn hiệu lực.'
                  : 'Only expired or revoked sessions can be deleted. Deselect active sessions.'}
              </p>
            )}
            {selectedSessions.length > 100 && (
              <p className={styles.selectionHint}>
                {vi
                  ? 'Chọn tối đa 100 phiên cho mỗi lần xóa.'
                  : 'Select at most 100 sessions per deletion.'}
              </p>
            )}
            <DataTable
              filters={
                <div className={styles.toolbar}>
                  <label className={styles.search}>
                    <span>{vi ? 'Tìm kiếm thiết bị' : 'Search devices'}</span>
                    <span className={styles.searchInput}>
                      <Input
                        type="search"
                        value={query}
                        onChange={(event) => {
                          setQuery(event.target.value);
                          setSelectedSessions([]);
                        }}
                        placeholder={
                          vi ? 'Tìm theo thiết bị, trình duyệt...' : 'Search device or browser...'
                        }
                      />
                      <svg
                        className={styles.searchIcon}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        <circle cx="11" cy="11" r="7" />
                        <path d="m16 16 4 4" />
                      </svg>
                    </span>
                  </label>
                  <label>
                    <span>{vi ? 'Loại thiết bị' : 'Device type'}</span>
                    <Select
                      value={typeFilter}
                      onChange={(event) => {
                        setTypeFilter(event.target.value);
                        setSelectedSessions([]);
                      }}
                    >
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
                      onChange={(event) => {
                        setStatusFilter(event.target.value);
                        setSelectedSessions([]);
                      }}
                    >
                      <option value="all">{vi ? 'Tất cả' : 'All'}</option>
                      <option value="current">{vi ? 'Phiên hiện tại' : 'Current session'}</option>
                      <option value="active">{vi ? 'Còn hiệu lực' : 'Active'}</option>
                      <option value="expired">{vi ? 'Hết hạn' : 'Expired'}</option>
                      <option value="revoked">{vi ? 'Đã thu hồi' : 'Revoked'}</option>
                    </Select>
                  </label>
                </div>
              }
              resetKey={JSON.stringify([query, typeFilter, statusFilter])}
              columns={columns}
              rows={filtered}
              rowKey={(session) => session.id}
              selectable
              columnSettings
              exportFileName="phien-dang-nhap.xlsx"
              onSelectionChange={setSelectedSessions}
              pageSizes={[10, 25, 50]}
              language={vi ? 'vi' : 'en'}
              emptyMessage={vi ? 'Không tìm thấy phiên phù hợp.' : 'No matching sessions found.'}
              actions={
                <>
                  <Button
                    type="button"
                    className={styles.toolbarIcon}
                    disabled={busy || !sessions.some((session) => session.status === 'active')}
                    onClick={() => void revokeOthers()}
                    aria-label={
                      vi ? 'Đăng xuất tất cả thiết bị khác' : 'Sign out all other devices'
                    }
                    title={vi ? 'Đăng xuất tất cả thiết bị khác' : 'Sign out all other devices'}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M10 17v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M14 8l4 4-4 4M8 12h10" />
                    </svg>
                  </Button>
                  <Button
                    type="button"
                    className={`${styles.toolbarIcon} ${styles.deleteSelected}`}
                    disabled={
                      busy ||
                      selectedSessions.length === 0 ||
                      selectedSessions.length > 100 ||
                      selectedSessions.some(
                        (session) => session.status !== 'expired' && session.status !== 'revoked',
                      )
                    }
                    onClick={() => void deleteSelected()}
                    aria-label={
                      vi
                        ? `Xóa ${selectedSessions.length} phiên đã chọn`
                        : `Delete ${selectedSessions.length} selected sessions`
                    }
                    title={
                      vi
                        ? 'Chỉ chọn tối đa 100 phiên hết hạn hoặc đã thu hồi để xóa'
                        : 'Select up to 100 expired or revoked sessions to delete'
                    }
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3" />
                    </svg>
                    {selectedSessions.length > 0 && (
                      <span className={styles.selectionCount}>{selectedSessions.length}</span>
                    )}
                  </Button>
                </>
              }
            />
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
