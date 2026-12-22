'use client';
import React, { useId, useMemo, useState } from 'react';
import styles from './ui.module.css';
import { Button as BaseButton, Input as BaseInput, Select as BaseSelect } from './controls';
export { Range } from './controls';
export { PasswordInput } from '../password-input';
export { Breadcrumb } from './breadcrumb';
export type { BreadcrumbItem } from './breadcrumb';

type Tone = 'primary' | 'secondary' | 'success' | 'warning' | 'info' | 'error';
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'solid' | 'outline' | 'ghost';
  tone?: Tone;
};
export function Button({
  variant = 'solid',
  tone = 'primary',
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      type={type}
      className={`${styles.button} ${styles[variant]} ${styles[tone]} ${className}`}
      {...props}
    />
  );
}
export function Badge({
  tone = 'primary',
  outline = false,
  children,
}: {
  tone?: Tone;
  outline?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span className={`${styles.badge} ${styles[tone]} ${outline ? styles.badgeOutline : ''}`}>
      {children}
    </span>
  );
}
export function Card({
  title,
  children,
  className = '',
}: {
  title?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`${styles.card} ${className}`}>
      {title && <h2 className={styles.cardTitle}>{title}</h2>}
      {children}
    </section>
  );
}
export function Input({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <BaseInput className={`${styles.input} ${className}`} {...props} />;
}
export function Textarea({
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${styles.input} ${styles.textarea} ${className}`} {...props} />;
}
export function Select({
  className = '',
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <BaseSelect className={`${styles.input} ${styles.select} ${className}`} {...props} />;
}
type FormFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
};
export function FormField({ label, error, hint, id: passedId, ...props }: FormFieldProps) {
  const generated = useId();
  const id = passedId ?? generated;
  const descriptionId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <Input id={id} aria-invalid={!!error} aria-describedby={descriptionId} {...props} />
      {error ? (
        <span id={`${id}-error`} className={styles.errorText}>
          {error}
        </span>
      ) : (
        hint && (
          <span id={`${id}-hint`} className={styles.hint}>
            {hint}
          </span>
        )
      )}
    </div>
  );
}
type ChoiceProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: React.ReactNode;
};
export function Checkbox({ label, className = '', ...props }: ChoiceProps) {
  return (
    <label className={`${styles.choice} ${className}`}>
      <input type="checkbox" {...props} />
      <span>{label}</span>
    </label>
  );
}
export function Radio({ label, className = '', ...props }: ChoiceProps) {
  return (
    <label className={`${styles.choice} ${className}`}>
      <input type="radio" {...props} />
      <span>{label}</span>
    </label>
  );
}
export function Switch({ label, className = '', ...props }: ChoiceProps) {
  return (
    <label className={`${styles.switch} ${className}`}>
      <input type="checkbox" role="switch" {...props} />
      <span>{label}</span>
    </label>
  );
}
export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  sortValue?: (row: T) => string | number;
};
type DataTableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  searchText?: (row: T) => string;
  pageSizes?: number[];
  emptyMessage?: string;
};
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  searchText,
  pageSizes = [5, 10, 25],
  emptyMessage = 'Không có dữ liệu.',
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(pageSizes[0] ?? 5);
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    const found =
      term && searchText
        ? rows.filter((row) => searchText(row).toLocaleLowerCase().includes(term))
        : [...rows];
    const column = columns.find((item) => item.key === sort?.key);
    if (column?.sortValue && sort)
      found.sort((a, b) => {
        const av = column.sortValue!(a);
        const bv = column.sortValue!(b);
        const result =
          typeof av === 'number' && typeof bv === 'number'
            ? av - bv
            : String(av).localeCompare(String(bv), undefined, {
                numeric: true,
                sensitivity: 'base',
              });
        return sort.direction === 'asc' ? result : -result;
      });
    return found;
  }, [rows, query, searchText, columns, sort]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, totalPages - 1);
  const visible = filtered.slice(current * pageSize, (current + 1) * pageSize);
  function toggleSort(key: string) {
    setSort((previous) => ({
      key,
      direction: previous?.key === key && previous.direction === 'asc' ? 'desc' : 'asc',
    }));
    setPage(0);
  }
  return (
    <div className={styles.dataTable}>
      {searchText && (
        <label className={styles.search}>
          <span>Tìm kiếm</span>
          <Input
            type="search"
            placeholder="Tìm kiếm..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
          />
        </label>
      )}
      <div className={styles.tableScroll}>
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  aria-sort={
                    sort?.key === column.key
                      ? sort.direction === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : undefined
                  }
                >
                  {column.sortValue ? (
                    <button
                      className={styles.sortButton}
                      type="button"
                      onClick={() => toggleSort(column.key)}
                    >
                      {column.header}{' '}
                      {sort?.key === column.key ? (sort.direction === 'asc' ? '↑' : '↓') : '↕'}
                    </button>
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
                  {columns.map((column) => (
                    <td key={column.key}>{column.render(row)}</td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className={styles.empty}>
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className={styles.pagination}>
        <label>
          Hiển thị{' '}
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(0);
            }}
          >
            {pageSizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>{' '}
          dòng
        </label>
        <span>
          {filtered.length ? current * pageSize + 1 : 0}–
          {Math.min((current + 1) * pageSize, filtered.length)} / {filtered.length}
        </span>
        <Button
          variant="outline"
          disabled={current === 0}
          onClick={() => setPage(current - 1)}
          aria-label="Trang trước"
        >
          ‹
        </Button>
        <span>
          {current + 1} / {totalPages}
        </span>
        <Button
          variant="outline"
          disabled={current + 1 >= totalPages}
          onClick={() => setPage(current + 1)}
          aria-label="Trang sau"
        >
          ›
        </Button>
      </div>
    </div>
  );
}
