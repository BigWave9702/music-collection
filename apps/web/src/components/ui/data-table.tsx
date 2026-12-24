'use client';

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button, Select } from './controls';
import styles from './data-table.module.css';
import { downloadXlsx } from './export-xlsx';

export type Column<T> = {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number | null | undefined;
  exportValue?: (row: T) => string | number | null | undefined;
  hideable?: boolean;
};
export type DataTableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  selectable?: boolean;
  sortable?: boolean;
  pagination?: boolean;
  showPageSize?: boolean;
  pageSizes?: number[];
  emptyMessage?: string;
  language?: 'vi' | 'en';
  onSelectionChange?: (selectedRows: T[]) => void;
  columnSettings?: boolean;
  exportFileName?: string;
  actions?: ReactNode;
  filters?: ReactNode;
  resetKey?: string;
  serverPagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (pageSize: number) => void;
  };
  serverSort?: {
    key: string;
    direction: 'asc' | 'desc';
    onChange: (sort: { key: string; direction: 'asc' | 'desc' }) => void;
  };
};

function SelectPage({
  checked,
  partial,
  label,
  onChange,
}: {
  checked: boolean;
  partial: boolean;
  label: string;
  onChange: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = partial;
  }, [partial]);
  return (
    <input ref={ref} type="checkbox" checked={checked} aria-label={label} onChange={onChange} />
  );
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  selectable = false,
  sortable = true,
  pagination = true,
  showPageSize = true,
  pageSizes = [10, 25, 50],
  emptyMessage,
  language = 'vi',
  onSelectionChange,
  columnSettings = false,
  exportFileName,
  actions,
  filters,
  resetKey,
  serverPagination,
  serverSort,
}: DataTableProps<T>) {
  const vi = language === 'vi';
  const sizes = pageSizes.filter((size) => Number.isInteger(size) && size > 0);
  const options = sizes.length ? sizes : [10];
  const [pageSize, setPageSize] = useState(options[0]);
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [previousResetKey, setPreviousResetKey] = useState(resetKey);
  if (previousResetKey !== resetKey) {
    setPreviousResetKey(resetKey);
    setPage(0);
    setSelected(new Set());
  }
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);
  const settingsId = useId();
  useEffect(() => {
    if (!settingsOpen) return;
    const outside = (event: PointerEvent) => {
      if (!settingsRef.current?.contains(event.target as Node)) setSettingsOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSettingsOpen(false);
        settingsRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [settingsOpen]);
  const visibleColumns = columns.filter((column) => !hidden.has(column.key));
  const sorted = useMemo(() => {
    const items = [...rows];
    const column = columns.find((item) => item.key === sort?.key);
    if (!serverSort && sortable && column?.sortValue && sort)
      items.sort((a, b) => {
        const left = column.sortValue!(a),
          right = column.sortValue!(b);
        if (left == null || right == null) return left == null ? (right == null ? 0 : 1) : -1;
        const result =
          typeof left === 'number' && typeof right === 'number'
            ? left - right
            : String(left).localeCompare(String(right), language, {
                numeric: true,
                sensitivity: 'base',
              });
        return sort.direction === 'asc' ? result : -result;
      });
    return items;
  }, [rows, columns, sort, sortable, language, serverSort]);
  const effectiveSize = serverPagination?.pageSize ?? pageSize;
  const total = serverPagination?.total ?? sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / effectiveSize));
  const currentPage = Math.min(serverPagination ? serverPagination.page - 1 : page, totalPages - 1);
  const visible =
    pagination && !serverPagination
      ? sorted.slice(currentPage * effectiveSize, (currentPage + 1) * effectiveSize)
      : sorted;
  const keys = visible.map(rowKey);
  const selectedCount = keys.filter((key) => selected.has(key)).length;
  function setSelection(next: Set<string>) {
    setSelected(next);
    onSelectionChange?.(rows.filter((row) => next.has(rowKey(row))));
  }
  const activeSort = serverSort ?? sort;
  function toggleSort(key: string) {
    const next = {
      key,
      direction:
        activeSort?.key === key && activeSort.direction === 'asc'
          ? ('desc' as const)
          : ('asc' as const),
    };
    if (serverSort) serverSort.onChange(next);
    else {
      setSort(next);
      setPage(0);
    }
  }
  const start = total ? currentPage * effectiveSize + 1 : 0;
  const end = Math.min((currentPage + 1) * effectiveSize, total);
  return (
    <div className={styles.dataTable}>
      {(filters || columnSettings || exportFileName || actions) && (
        <div className={styles.tools}>
          {filters && <div className={styles.filters}>{filters}</div>}
          {(columnSettings || exportFileName || actions) && (
            <div className={styles.toolGroup}>
              {columnSettings && (
                <div className={styles.settings} ref={settingsRef}>
                  <Button
                    type="button"
                    className={styles.toolButton}
                    aria-label={vi ? 'Chọn cột hiển thị' : 'Choose visible columns'}
                    title={vi ? 'Chọn cột hiển thị' : 'Choose visible columns'}
                    aria-expanded={settingsOpen}
                    aria-controls={settingsId}
                    onClick={() => setSettingsOpen(!settingsOpen)}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      aria-hidden="true"
                    >
                      <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
                      <circle cx="12" cy="12" r="7" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </Button>
                  <div
                    id={settingsId}
                    className={styles.settingsMenu}
                    data-state={settingsOpen ? 'open' : 'closed'}
                    aria-hidden={!settingsOpen}
                    inert={!settingsOpen}
                    role="group"
                    aria-label={vi ? 'Cột hiển thị' : 'Visible columns'}
                  >
                    <strong>{vi ? 'Cột hiển thị' : 'Visible columns'}</strong>
                    {columns
                      .filter((column) => column.hideable !== false)
                      .map((column) => (
                        <label key={column.key}>
                          <input
                            type="checkbox"
                            checked={!hidden.has(column.key)}
                            disabled={!hidden.has(column.key) && visibleColumns.length === 1}
                            onChange={(event) => {
                              const next = new Set(hidden);
                              if (event.target.checked) next.delete(column.key);
                              else {
                                next.add(column.key);
                                if (sort?.key === column.key) setSort(null);
                              }
                              setHidden(next);
                            }}
                          />
                          <span className={styles.settingsCheck} aria-hidden="true">
                            ✓
                          </span>
                          <span>{column.header}</span>
                        </label>
                      ))}
                  </div>
                </div>
              )}
              {exportFileName && (
                <Button
                  type="button"
                  className={styles.toolButton}
                  disabled={
                    !sorted.length ||
                    !visibleColumns.some(
                      (column) => column.exportValue && typeof column.header === 'string',
                    )
                  }
                  aria-label={vi ? 'Tải xuống Excel' : 'Download Excel'}
                  title={vi ? 'Tải xuống Excel' : 'Download Excel'}
                  onClick={() => {
                    const exportColumns = visibleColumns.filter(
                      (column) => column.exportValue && typeof column.header === 'string',
                    );
                    downloadXlsx(
                      [
                        exportColumns.map((column) => column.header),
                        ...sorted.map((row) =>
                          exportColumns.map((column) => column.exportValue!(row)),
                        ),
                      ],
                      exportFileName,
                    );
                  }}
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
                    <path d="M12 3v12m-4-4 4 4 4-4M4 17v3h16v-3" />
                  </svg>
                </Button>
              )}
              {actions}
            </div>
          )}
        </div>
      )}
      <div className={styles.tableScroll}>
        <table>
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className={styles.checkCell}>
                  <SelectPage
                    checked={keys.length > 0 && selectedCount === keys.length}
                    partial={selectedCount > 0 && selectedCount < keys.length}
                    label={vi ? 'Chọn tất cả dòng trên trang' : 'Select all rows on this page'}
                    onChange={() => {
                      const next = new Set(selected);
                      const remove = keys.length > 0 && selectedCount === keys.length;
                      keys.forEach((key) => (remove ? next.delete(key) : next.add(key)));
                      setSelection(next);
                    }}
                  />
                </th>
              )}
              {visibleColumns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    activeSort?.key === column.key
                      ? activeSort.direction === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : undefined
                  }
                >
                  {sortable && column.sortValue ? (
                    <Button
                      type="button"
                      data-table-sort
                      className={styles.sortButton}
                      onClick={() => toggleSort(column.key)}
                    >
                      {column.header}
                      <span className={styles.sortIcon} aria-hidden="true">
                        {activeSort?.key === column.key
                          ? activeSort.direction === 'asc'
                            ? '↑'
                            : '↓'
                          : '↕'}
                      </span>
                    </Button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length ? (
              visible.map((row) => (
                <tr key={rowKey(row)}>
                  {selectable && (
                    <td className={styles.checkCell}>
                      <input
                        type="checkbox"
                        checked={selected.has(rowKey(row))}
                        aria-label={vi ? `Chọn dòng ${rowKey(row)}` : `Select row ${rowKey(row)}`}
                        onChange={(event) => {
                          const next = new Set(selected);
                          if (event.target.checked) next.add(rowKey(row));
                          else next.delete(rowKey(row));
                          setSelection(next);
                        }}
                      />
                    </td>
                  )}
                  {visibleColumns.map((column) => (
                    <td key={column.key}>{column.render(row)}</td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={visibleColumns.length + (selectable ? 1 : 0)} className={styles.empty}>
                  {emptyMessage ?? (vi ? 'Không có dữ liệu.' : 'No data available.')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {pagination && (
        <div className={styles.footer}>
          {showPageSize && (
            <label className={styles.pageSize}>
              {vi ? 'Hiển thị' : 'Show'}{' '}
              <Select
                value={effectiveSize}
                aria-label={vi ? 'Số dòng mỗi trang' : 'Rows per page'}
                onChange={(event) => {
                  const size = Number(event.target.value);
                  if (serverPagination) serverPagination.onPageSizeChange(size);
                  else {
                    setPageSize(size);
                    setPage(0);
                  }
                }}
              >
                {options.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </Select>{' '}
              {vi ? 'dòng mỗi trang' : 'per page'}
            </label>
          )}
          <div className={styles.pages}>
            <span aria-live="polite">
              {start}–{end} / {total}
            </span>
            <Button
              type="button"
              className={styles.pageButton}
              disabled={currentPage === 0}
              aria-label={vi ? 'Trang trước' : 'Previous page'}
              onClick={() =>
                serverPagination
                  ? serverPagination.onPageChange(currentPage)
                  : setPage(currentPage - 1)
              }
            >
              ‹
            </Button>
            <span
              className={styles.pageCurrent}
              aria-label={
                vi
                  ? `Trang ${currentPage + 1} trên ${totalPages}`
                  : `Page ${currentPage + 1} of ${totalPages}`
              }
            >
              {currentPage + 1}
            </span>
            <Button
              type="button"
              className={styles.pageButton}
              disabled={currentPage + 1 >= totalPages}
              aria-label={vi ? 'Trang sau' : 'Next page'}
              onClick={() =>
                serverPagination
                  ? serverPagination.onPageChange(currentPage + 2)
                  : setPage(currentPage + 1)
              }
            >
              ›
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
