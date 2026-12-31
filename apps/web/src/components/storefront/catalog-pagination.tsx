'use client';

import { ReleasePageSize } from './release-page-size';
import styles from './release-catalog.module.css';

export function CatalogPagination({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  vi,
}: {
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  vi: boolean;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const start = total ? (currentPage - 1) * pageSize + 1 : 0;
  const end = Math.min(currentPage * pageSize, total);
  const pageNumbers = Array.from(
    new Set(
      [1, 2, 3, 4, currentPage - 1, currentPage, currentPage + 1, totalPages].filter(
        (number) => number >= 1 && number <= totalPages,
      ),
    ),
  ).sort((a, b) => a - b);

  return (
    <div className={styles.paginationBar}>
      <span className={styles.pageRange} aria-live="polite">
        {start} – {end} {vi ? 'trong' : 'of'} {total}
      </span>
      <nav className={styles.pagination} aria-label={vi ? 'Phân trang' : 'Pagination'}>
        <button
          type="button"
          className={styles.pageArrow}
          disabled={currentPage === 1}
          aria-label={vi ? 'Trang trước' : 'Previous page'}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        {pageNumbers.map((number, index) => (
          <span className={styles.pageItem} key={number}>
            {index > 0 && number - pageNumbers[index - 1] > 1 && (
              <span className={styles.ellipsis} aria-hidden="true">
                …
              </span>
            )}
            <button
              type="button"
              aria-label={`${vi ? 'Trang' : 'Page'} ${number}`}
              aria-current={currentPage === number ? 'page' : undefined}
              onClick={() => onPageChange(number)}
            >
              {number}
            </button>
          </span>
        ))}
        <button
          type="button"
          className={styles.pageArrow}
          disabled={currentPage === totalPages}
          aria-label={vi ? 'Trang tiếp' : 'Next page'}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </nav>
      <div className={styles.pageSizeDropdown}>
        <ReleasePageSize value={pageSize} vi={vi} onChange={onPageSizeChange} />
      </div>
    </div>
  );
}
