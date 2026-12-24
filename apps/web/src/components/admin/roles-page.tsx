'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../language-provider';
import { Button, Input, Select } from '../ui/controls';
import { DataTable, type Column } from '../ui/data-table';
import { downloadXlsx } from '../ui/export-xlsx';
import { ContentSkeleton } from './content-skeleton';
import styles from './roles-page.module.css';

type Role = { code: string; displayName: string; userCount: number };
type Result = { items: Role[]; page: number; pageSize: number; total: number };
const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
const systemRoles = new Set(['admin', 'user', 'artist', 'seller']);

export function RolesPage() {
  const { language } = useLanguage();
  const router = useRouter();
  const vi = language === 'vi';
  const [search, setSearch] = useState('');
  const [assignment, setAssignment] = useState('all');
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: 'code',
    direction: 'asc',
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<'load' | 'forbidden' | null>(null);
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState<Role[]>([]);
  const [modal, setModal] = useState<'add' | Role | null>(null);
  const [code, setCode] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      async () => {
        setLoading(true);
        setError(null);
        try {
          const params = new URLSearchParams({
            search: search.trim(),
            assignment,
            sortBy: sort.key,
            order: sort.direction,
            page: String(page),
            pageSize: String(pageSize),
          });
          const response = await fetch(`${api}/roles?${params}`, {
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
          if (!response.ok) throw new Error('Unable to load roles');
          const data: Result = await response.json();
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
  }, [search, assignment, sort, page, pageSize, retry, router]);

  const refresh = () => {
    setSelected([]);
    setRetry((value) => value + 1);
  };
  const editable = (role: Role) => !systemRoles.has(role.code) && role.userCount === 0;
  async function saveRole(event: React.FormEvent) {
    event.preventDefault();
    if (modal === 'add' && !/^[a-z][a-z0-9_]{1,49}$/.test(code)) {
      setMessage(
        vi
          ? 'Mã gồm 2–50 ký tự, bắt đầu bằng chữ thường; chỉ dùng chữ thường, số và dấu gạch dưới.'
          : 'Use 2–50 lowercase letters, digits or underscores, beginning with a letter.',
      );
      return;
    }
    if (!displayName.trim() || displayName.trim().length > 100) {
      setMessage(
        vi
          ? 'Tên vai trò phải có từ 1 đến 100 ký tự.'
          : 'Role name must be between 1 and 100 characters.',
      );
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(
        modal === 'add'
          ? `${api}/roles`
          : `${api}/roles/${encodeURIComponent((modal as Role).code)}`,
        {
          method: modal === 'add' ? 'POST' : 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            modal === 'add'
              ? { code, displayName: displayName.trim() }
              : { displayName: displayName.trim() },
          ),
        },
      );
      if (response.status === 401) {
        router.replace('/login');
        return;
      }
      if (!response.ok) {
        setMessage(
          response.status === 409
            ? vi
              ? 'Mã đã tồn tại hoặc vai trò không thể chỉnh sửa.'
              : 'The code exists or the role cannot be edited.'
            : vi
              ? 'Không thể lưu vai trò.'
              : 'Unable to save role.',
        );
        return;
      }
      setModal(null);
      refresh();
    } catch {
      setMessage(vi ? 'Không thể kết nối máy chủ.' : 'Unable to connect to the server.');
    } finally {
      setBusy(false);
    }
  }
  async function deleteRoles(roles: Role[]) {
    if (
      !roles.length ||
      roles.some((role) => !editable(role)) ||
      !window.confirm(
        vi
          ? `Xóa mềm ${roles.length} vai trò đã chọn?`
          : `Soft-delete ${roles.length} selected role(s)?`,
      )
    )
      return;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`${api}/roles/bulk-delete`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codes: roles.map((role) => role.code) }),
      });
      if (response.status === 401) {
        router.replace('/login');
        return;
      }
      if (!response.ok) {
        setMessage(
          vi
            ? 'Không thể xóa: vai trò đã thay đổi hoặc đang được sử dụng.'
            : 'Cannot delete: a role has changed or is in use.',
        );
        return;
      }
      refresh();
    } catch {
      setMessage(vi ? 'Không thể kết nối máy chủ.' : 'Unable to connect to the server.');
    } finally {
      setBusy(false);
    }
  }
  async function exportRoles() {
    setBusy(true);
    setMessage('');
    try {
      const rows: Role[] = [];
      let next = 1;
      let total = 0;
      do {
        const params = new URLSearchParams({
          search: search.trim(),
          assignment,
          sortBy: sort.key,
          order: sort.direction,
          page: String(next),
          pageSize: '100',
        });
        const response = await fetch(`${api}/roles?${params}`, {
          credentials: 'include',
          cache: 'no-store',
        });
        if (response.status === 401) {
          router.replace('/login');
          return;
        }
        if (!response.ok) throw new Error();
        const data: Result = await response.json();
        rows.push(...data.items);
        total = data.total;
        if (!data.items.length) break;
        next++;
      } while (rows.length < total);
      downloadXlsx(
        [
          [
            vi ? 'Mã vai trò' : 'Role code',
            vi ? 'Tên vai trò' : 'Role name',
            vi ? 'Số người dùng' : 'Users',
            vi ? 'Tình trạng gán' : 'Assignment',
          ],
          ...rows.map((role) => [
            role.code,
            role.displayName,
            role.userCount,
            role.userCount
              ? vi
                ? 'Đã có người dùng'
                : 'Assigned'
              : vi
                ? 'Chưa có người dùng'
                : 'Unassigned',
          ]),
        ],
        'vai-tro.xlsx',
      );
    } catch {
      setMessage(vi ? 'Không thể tải xuống danh sách vai trò.' : 'Unable to export roles.');
    } finally {
      setBusy(false);
    }
  }

  const columns: Column<Role>[] = [
    {
      key: 'code',
      header: vi ? 'Mã vai trò' : 'Role code',
      render: (role) => role.code,
      sortValue: (role) => role.code,
    },
    {
      key: 'name',
      header: vi ? 'Tên vai trò' : 'Role name',
      render: (role) => role.displayName,
      sortValue: (role) => role.displayName,
    },
    {
      key: 'users',
      header: vi ? 'Số người dùng' : 'Users',
      render: (role) => role.userCount,
      sortValue: (role) => role.userCount,
    },
    {
      key: 'assignment',
      header: vi ? 'Tình trạng gán' : 'Assignment',
      render: (role) =>
        role.userCount
          ? vi
            ? 'Đã có người dùng'
            : 'Assigned'
          : vi
            ? 'Chưa có người dùng'
            : 'Unassigned',
      sortValue: (role) => (role.userCount > 0 ? 1 : 0),
    },
    {
      key: 'actions',
      header: vi ? 'Thao tác' : 'Actions',
      render: (role) => (
        <div className={styles.rowActions}>
          <Button
            type="button"
            className={styles.iconButton}
            disabled={busy}
            title={vi ? 'Chỉnh sửa' : 'Edit'}
            aria-label={`${vi ? 'Chỉnh sửa' : 'Edit'} ${role.code}`}
            onClick={() => {
              setCode(role.code);
              setDisplayName(role.displayName);
              setMessage('');
              setModal(role);
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="m4 20 4-.8L19 8l-3-3L5 16zM14 7l3 3" />
            </svg>
          </Button>
          <Button
            type="button"
            className={`${styles.iconButton} ${styles.delete}`}
            disabled={busy || !editable(role)}
            title={
              editable(role)
                ? vi
                  ? 'Xóa vai trò'
                  : 'Delete role'
                : vi
                  ? 'Vai trò hệ thống hoặc đang được gán'
                  : 'System or assigned role'
            }
            aria-label={`${vi ? 'Xóa' : 'Delete'} ${role.code}`}
            onClick={() => void deleteRoles([role])}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3" />
            </svg>
          </Button>
        </div>
      ),
    },
  ];
  return (
    <div className={styles.content}>
      <section className={styles.card}>
        <h1>{vi ? 'Vai trò' : 'Roles'}</h1>
        <p className={styles.description}>
          {vi
            ? 'Danh sách vai trò và số người dùng được gán trong hệ thống.'
            : 'Roles and the number of users assigned to each role.'}
        </p>
        <div className={styles.filters}>
          <label>
            <span>{vi ? 'Tìm kiếm vai trò' : 'Search roles'}</span>
            <span className={styles.search}>
              <Input
                value={search}
                maxLength={100}
                onChange={(event) => {
                  setSelected([]);
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder={vi ? 'Tìm theo mã hoặc tên vai trò...' : 'Search role code or name...'}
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
            <span>{vi ? 'Tình trạng gán' : 'Assignment'}</span>
            <Select
              value={assignment}
              onChange={(event) => {
                setSelected([]);
                setAssignment(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">{vi ? 'Tất cả' : 'All'}</option>
              <option value="assigned">{vi ? 'Đã có người dùng' : 'Assigned'}</option>
              <option value="unassigned">{vi ? 'Chưa có người dùng' : 'Unassigned'}</option>
            </Select>
          </label>
          <div className={styles.actions}>
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                setCode('');
                setDisplayName('');
                setMessage('');
                setModal('add');
              }}
            >
              <span aria-hidden="true">＋</span>
              {vi ? 'Thêm vai trò' : 'Add role'}
            </Button>
            <Button
              type="button"
              className={styles.iconButton}
              disabled={busy || !result?.total}
              onClick={() => void exportRoles()}
              title={vi ? 'Tải xuống Excel' : 'Download Excel'}
              aria-label={vi ? 'Tải xuống Excel' : 'Download Excel'}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M12 3v12m-4-4 4 4 4-4M4 17v3h16v-3" />
              </svg>
            </Button>
            <Button
              type="button"
              className={`${styles.iconButton} ${styles.delete}`}
              disabled={busy || !selected.length || selected.some((role) => !editable(role))}
              onClick={() => void deleteRoles(selected)}
              title={vi ? 'Xóa các vai trò đã chọn' : 'Delete selected roles'}
              aria-label={vi ? 'Xóa các vai trò đã chọn' : 'Delete selected roles'}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3" />
              </svg>
            </Button>
          </div>
        </div>
        {message && !modal && (
          <p className={styles.message} role="alert">
            {message}
          </p>
        )}
        {loading && !result ? (
          <ContentSkeleton kind="sessions" vi={vi} />
        ) : error ? (
          <div className={styles.error} role="alert">
            <p>
              {error === 'forbidden'
                ? vi
                  ? 'Bạn không có quyền xem danh sách vai trò.'
                  : 'You do not have permission to view roles.'
                : vi
                  ? 'Không thể tải danh sách vai trò. Vui lòng thử lại.'
                  : 'Unable to load roles. Please try again.'}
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
              rowKey={(role) => role.code}
              language={language}
              selectable
              onSelectionChange={setSelected}
              resetKey={JSON.stringify([page, pageSize, search, assignment, sort, retry])}
              emptyMessage={vi ? 'Không tìm thấy vai trò phù hợp.' : 'No matching roles found.'}
              serverSort={{
                ...sort,
                onChange: (next) => {
                  setSelected([]);
                  setSort(next);
                  setPage(1);
                },
              }}
              serverPagination={{
                page: result?.page ?? page,
                pageSize,
                total: result?.total ?? 0,
                onPageChange: (next) => {
                  setSelected([]);
                  setPage(next);
                },
                onPageSizeChange: (size) => {
                  setSelected([]);
                  setPageSize(size);
                  setPage(1);
                },
              }}
            />
          </div>
        )}
        {modal && (
          <div
            className={styles.overlay}
            onClick={() => {
              if (!busy) setModal(null);
            }}
          >
            <form
              className={styles.dialog}
              role="dialog"
              aria-modal="true"
              aria-labelledby="role-dialog-title"
              onSubmit={(event) => void saveRole(event)}
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => {
                if (event.key === 'Escape' && !busy) setModal(null);
              }}
            >
              <h2 id="role-dialog-title">
                {modal === 'add'
                  ? vi
                    ? 'Thêm vai trò'
                    : 'Add role'
                  : vi
                    ? 'Chỉnh sửa vai trò'
                    : 'Edit role'}
              </h2>
              <label>
                {vi ? 'Mã vai trò' : 'Role code'}
                <Input
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  maxLength={50}
                  autoFocus={modal === 'add'}
                  disabled={busy || modal !== 'add'}
                />
              </label>
              <label>
                {vi ? 'Tên vai trò' : 'Role name'}
                <Input
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  maxLength={100}
                  autoFocus={modal !== 'add'}
                  disabled={busy}
                />
              </label>
              <p>
                {modal === 'add'
                  ? vi
                    ? 'Mã dùng chữ thường, số hoặc dấu gạch dưới; bắt đầu bằng chữ thường.'
                    : 'Use lowercase letters, numbers or underscores for the code; start with a letter.'
                  : vi
                    ? 'Mã vai trò được giữ nguyên để bảo toàn quyền hiện có.'
                    : 'The role code remains unchanged to preserve existing permissions.'}
              </p>
              {message && (
                <p className={styles.message} role="alert">
                  {message}
                </p>
              )}
              <div className={styles.dialogActions}>
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => setModal(null)}
                >
                  {vi ? 'Hủy' : 'Cancel'}
                </Button>
                <Button type="submit" variant="primary" disabled={busy}>
                  {busy ? (vi ? 'Đang lưu...' : 'Saving...') : vi ? 'Lưu' : 'Save'}
                </Button>
              </div>
            </form>
          </div>
        )}
      </section>
    </div>
  );
}
