'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { DisplayViewMenu, type DisplayView } from './display-view-menu';
import { CatalogPagination } from './catalog-pagination';
import styles from './artist-profile.module.css';

export function ArtistContentList({
  cards,
  vi,
  emptyMessage,
  resetKey,
  stacked = false,
  selectedView,
}: {
  cards: ReactNode[];
  vi: boolean;
  emptyMessage: string;
  resetKey?: string;
  stacked?: boolean;
  selectedView?: DisplayView;
}) {
  const [internalView, setView] = useState<DisplayView>('grid');
  const view = selectedView ?? internalView;
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  useEffect(() => {
    setPage(1);
  }, [resetKey]);
  const totalPages = Math.max(1, Math.ceil(cards.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const visible = cards.slice(start, start + pageSize);

  return (
    <>
      {selectedView === undefined && !stacked && (
        <div className={styles.listToolbar}>
          <DisplayViewMenu value={view} onChange={setView} vi={vi} />
        </div>
      )}
      {visible.length ? (
        <div
          className={
            stacked
              ? styles.releaseStack
              : view === 'grid'
                ? styles.previewGrid
                : view === 'list'
                  ? styles.contentList
                  : styles.contentCompact
          }
        >
          {visible}
        </div>
      ) : (
        <p className={styles.empty}>{emptyMessage}</p>
      )}
      <CatalogPagination
        total={cards.length}
        page={currentPage}
        pageSize={pageSize}
        vi={vi}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </>
  );
}
