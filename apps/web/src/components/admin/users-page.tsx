'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../language-provider';
import { Button, Input, Select } from '../ui/controls';
import { DataTable, type Column } from '../ui/data-table';
import { ContentSkeleton } from './content-skeleton';
import { UserRegistrationDialog } from './user-registration-dialog';
import styles from './roles-page.module.css';
import userStyles from './users-page.module.css';

type Role = { code: string; displayName: string };
type User = {
  id: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  createdAt: string;
  roles: Role[];
};
type UserResult = { items: User[]; page: number; pageSize: number; total: number };
type RolesResult = { items: Role[]; page: number; total: number };
const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

export function UsersPage() {
  const { language } = useLanguage();
  const router = useRouter();
  const vi = language === 'vi';
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [role, setRole] = useState('');
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: 'createdAt',
    direction: 'desc',
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [result, setResult] = useState<UserResult | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [rolesError, setRolesError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<'load' | 'forbidden' | null>(null);
  const [retry, setRetry] = useState(0);
  const [addingUser, setAddingUser] = useState(false);
  const [created, setCreated] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      async () => {
        setLoading(true);
        setError(null);
        try {
          const params = new URLSearchParams({
            search: search.trim(),
            sortBy: sort.key,
            order: sort.direction,
            page: String(page),
            pageSize: String(pageSize),
          });
          if (status) params.set('status', status);
          if (role) params.set('role', role);
          const response = await fetch(`${api}/users?${params}`, {
            credentials: 'include',
            cache: 'no-store',
            signal: controller.signal,
          });
          if (response.status === 401) {
            router.replace('/login');
            return;
          }
          if (response.status === 403) {
            setError('forbidden');
            return;
          }
          if (!response.ok) throw new Error('Unable to load users');
          const data: UserResult = await response.json();
          if (!controller.signal.aborted) {
            setResult(data);
            if (data.page !== page) setPage(data.page);
          }
        } catch {
          if (!controller.signal.aborted) setError('load');
        } finally {
          if (!controller.signal.aborted) setLoading(false);
        }
      },
      search ? 250 : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, status, role, sort, page, pageSize, retry, router]);

  useEffect(() => {
    const controller = new AbortController();
    async function loadRoles() {
      try {
        const all: Role[] = [];
        let next = 1;
        let total: number;
        do {
          const response = await fetch(`${api}/roles?page=${next}&pageSize=100`, {
            credentials: 'include',
            cache: 'no-store',
            signal: controller.signal,
          });
          if (response.status === 401) {
            router.replace('/login');
            return;
          }
          if (!response.ok) throw new Error('Unable to load roles');
          const data: RolesResult = await response.json();
          if (!data.items.length && data.total === 0) break;
          if (!data.items.length || data.page !== next)
            throw new Error('Role list changed while loading');
          all.push(...data.items);
          total = data.total;
          next++;
        } while (all.length < total);
        if (!controller.signal.aborted) {
          setRoles(all);
          setRolesError(false);
        }
      } catch {
        if (!controller.signal.aborted) setRolesError(true);
      }
    }
    void loadRoles();
    return () => controller.abort();
  }, [retry, router]);

  const labels = vi
    ? { ACTIVE: 'Hoạt động', SUSPENDED: 'Tạm khóa', DELETED: 'Đã xóa' }
    : { ACTIVE: 'Active', SUSPENDED: 'Suspended', DELETED: 'Deleted' };
  const columns: Column<User>[] = [
    {
      key: 'name',
      header: vi ? 'Người dùng' : 'User',
      sortValue: (user) => user.displayName,
      render: (user) => (
        <div className={userStyles.identity}>
          <span className={userStyles.avatar}>
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="" />
            ) : (
              user.displayName.trim().slice(0, 1).toUpperCase() || '?'
            )}
          </span>
          <span>{user.displayName}</span>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      sortValue: (user) => user.email,
      render: (user) => user.email,
    },
    {
      key: 'roles',
      header: vi ? 'Vai trò' : 'Roles',
      render: (user) =>
        user.roles.length ? (
          <div className={userStyles.roles}>
            {user.roles.map((item) => (
              <span className={userStyles.role} key={item.code}>
                {item.displayName}
              </span>
            ))}
          </div>
        ) : (
          '—'
        ),
    },
    {
      key: 'status',
      header: vi ? 'Trạng thái' : 'Status',
      sortValue: (user) => user.status,
      render: (user) => (
        <span className={`${userStyles.status} ${userStyles[user.status]}`}>
          {labels[user.status]}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: vi ? 'Ngày tạo' : 'Created',
      sortValue: (user) => user.createdAt,
      render: (user) =>
        new Intl.DateTimeFormat(vi ? 'vi-VN' : 'en-GB', {
          dateStyle: 'short',
          timeStyle: 'short',
        }).format(new Date(user.createdAt)),
    },
    {
      key: 'actions',
      header: vi ? 'Thao tác' : 'Actions',
      render: (user) => (
        <div className={userStyles.actions}>
          <Button
            type="button"
            className={userStyles.iconButton}
            title={vi ? 'Xem chi tiết' : 'View details'}
            aria-label={`${vi ? 'Xem chi tiết' : 'View details'} ${user.displayName}`}
            onClick={() => router.push(`/admin/users/${encodeURIComponent(user.id)}`)}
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
              <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </Button>
          <Button
            type="button"
            className={userStyles.iconButton}
            title={vi ? 'Chỉnh sửa' : 'Edit'}
            aria-label={`${vi ? 'Chỉnh sửa' : 'Edit'} ${user.displayName}`}
            onClick={() => router.push(`/admin/users/${encodeURIComponent(user.id)}/edit`)}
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
              <path d="m4 20 4-.8L19 8l-3-3L5 16zM14 7l3 3" />
            </svg>
          </Button>
        </div>
      ),
    },
  ];
  return (
    <div className={styles.content}>
      <section className={styles.card}>
        <h1>{vi ? 'Người dùng' : 'Users'}</h1>
        <p className={styles.description}>
          {vi ? 'Danh sách tài khoản người dùng trong hệ thống.' : 'User accounts in the system.'}
        </p>
        <div className={styles.filters}>
          <label>
            <span>{vi ? 'Tìm kiếm người dùng' : 'Search users'}</span>
            <span className={styles.search}>
              <Input
                value={search}
                maxLength={100}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder={vi ? 'Tìm theo tên hoặc email...' : 'Search name or email...'}
              />
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m16 16 4 4" />
              </svg>
            </span>
          </label>
          <label>
            <span>{vi ? 'Vai trò' : 'Role'}</span>
            <Select
              value={role}
              disabled={rolesError}
              onChange={(event) => {
                setRole(event.target.value);
                setPage(1);
              }}
            >
              <option value="">{vi ? 'Tất cả' : 'All'}</option>
              {roles.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.displayName}
                </option>
              ))}
            </Select>
          </label>
          <label>
            <span>{vi ? 'Trạng thái' : 'Status'}</span>
            <Select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
            >
              <option value="">{vi ? 'Tất cả' : 'All'}</option>
              <option value="ACTIVE">{labels.ACTIVE}</option>
              <option value="SUSPENDED">{labels.SUSPENDED}</option>
              <option value="DELETED">{labels.DELETED}</option>
            </Select>
          </label>
          <div className={styles.actions}>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                setCreated(false);
                setAddingUser(true);
              }}
            >
              <span aria-hidden="true">＋</span>
              {vi ? 'Thêm tài khoản' : 'Add account'}
            </Button>
          </div>
        </div>
        {created && (
          <p className={userStyles.success} role="status">
            {vi
              ? 'Tài khoản đã được xác minh và tạo thành công.'
              : 'The account was verified and created successfully.'}
          </p>
        )}
        {rolesError && (
          <p className={styles.error} role="alert">
            {vi ? 'Không thể tải bộ lọc vai trò.' : 'Unable to load role filter.'}{' '}
            <Button type="button" variant="outline" onClick={() => setRetry((value) => value + 1)}>
              {vi ? 'Thử lại' : 'Retry'}
            </Button>
          </p>
        )}
        {loading && !result ? (
          <ContentSkeleton kind="sessions" vi={vi} />
        ) : error ? (
          <div className={styles.error} role="alert">
            <p>
              {error === 'forbidden'
                ? vi
                  ? 'Bạn không có quyền xem danh sách người dùng.'
                  : 'You do not have permission to view users.'
                : vi
                  ? 'Không thể tải danh sách người dùng.'
                  : 'Unable to load users.'}
            </p>
            {error === 'load' && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setRetry((value) => value + 1)}
              >
                {vi ? 'Thử lại' : 'Retry'}
              </Button>
            )}
          </div>
        ) : (
          <div aria-busy={loading}>
            <DataTable
              columns={columns}
              rows={result?.items ?? []}
              rowKey={(user) => user.id}
              language={language}
              emptyMessage={vi ? 'Không tìm thấy người dùng phù hợp.' : 'No matching users found.'}
              serverSort={{
                ...sort,
                onChange: (next) => {
                  setSort(next);
                  setPage(1);
                },
              }}
              serverPagination={{
                page: result?.page ?? page,
                pageSize,
                total: result?.total ?? 0,
                onPageChange: setPage,
                onPageSizeChange: (size) => {
                  setPageSize(size);
                  setPage(1);
                },
              }}
            />
          </div>
        )}
        {addingUser && (
          <UserRegistrationDialog
            onClose={() => setAddingUser(false)}
            onCreated={() => {
              setAddingUser(false);
              setCreated(true);
              setSearch('');
              setStatus('');
              setRole('');
              setSort({ key: 'createdAt', direction: 'desc' });
              setPage(1);
              setRetry((value) => value + 1);
            }}
          />
        )}
      </section>
    </div>
  );
}
