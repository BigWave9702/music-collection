'use client';

import { useMemo, useState } from 'react';
import { useLanguage } from '../language-provider';
import { filterGroups, getFilterValue, type FilterKey } from './release-filters';
import { ReleaseSortMenu, type ReleaseSort } from './release-sort';
import { ReleaseViewMenu, type ReleaseView } from './release-view-menu';
import { ReleasePageSize } from './release-page-size';
import styles from './release-catalog.module.css';

type Release = {
  title: string;
  artist: string;
  year: number;
  format: string;
  genre: string;
  country: string;
  art: number;
};
const releases: Release[] = [
  {
    title: 'After Hours',
    artist: 'Nova',
    year: 2026,
    format: 'Vinyl',
    genre: 'Pop',
    country: 'Việt Nam',
    art: 0,
  },
  {
    title: 'Neon Bloom',
    artist: 'Rei',
    year: 2025,
    format: 'CD',
    genre: 'Electronic',
    country: 'Việt Nam',
    art: 1,
  },
  {
    title: 'Motion',
    artist: 'Juno',
    year: 2026,
    format: 'Vinyl',
    genre: 'Hip Hop',
    country: 'Việt Nam',
    art: 2,
  },
  {
    title: 'Soul Signal',
    artist: 'Sol & The City',
    year: 2024,
    format: 'CD',
    genre: 'Soul',
    country: 'Việt Nam',
    art: 3,
  },
  {
    title: 'Echoes in Blue',
    artist: 'The Haze',
    year: 2025,
    format: 'Cassette',
    genre: 'Rock',
    country: 'Anh',
    art: 4,
  },
  {
    title: 'Slow Waves',
    artist: 'Minh An',
    year: 2023,
    format: 'Vinyl',
    genre: 'Jazz',
    country: 'Việt Nam',
    art: 5,
  },
  {
    title: 'Daydream',
    artist: 'Lumi',
    year: 2025,
    format: 'CD',
    genre: 'Pop',
    country: 'Việt Nam',
    art: 6,
  },
  {
    title: 'Midnight Radio',
    artist: 'Maya Lane',
    year: 2024,
    format: 'Vinyl',
    genre: 'Hip Hop',
    country: 'Mỹ',
    art: 7,
  },
  {
    title: 'Sunday Tape',
    artist: 'Lofi Club',
    year: 2022,
    format: 'Cassette',
    genre: 'Electronic',
    country: 'Việt Nam',
    art: 8,
  },
  {
    title: 'City Lights',
    artist: 'Orbit',
    year: 2026,
    format: 'CD',
    genre: 'Hip Hop',
    country: 'Hàn Quốc',
    art: 1,
  },
  {
    title: 'Dreamscape',
    artist: 'Wave',
    year: 2023,
    format: 'Vinyl',
    genre: 'Electronic',
    country: 'Anh',
    art: 4,
  },
  {
    title: 'Golden Hour',
    artist: 'Elio',
    year: 2024,
    format: 'CD',
    genre: 'Jazz',
    country: 'Mỹ',
    art: 5,
  },
  {
    title: 'Soft Focus',
    artist: 'Lyra',
    year: 2025,
    format: 'Vinyl',
    genre: 'Pop',
    country: 'Hàn Quốc',
    art: 8,
  },
  {
    title: 'Late Night',
    artist: 'Aeri',
    year: 2022,
    format: 'Cassette',
    genre: 'Soul',
    country: 'Việt Nam',
    art: 3,
  },
  {
    title: 'Echo Chamber',
    artist: 'Aura',
    year: 2021,
    format: 'CD',
    genre: 'Rock',
    country: 'Mỹ',
    art: 2,
  },
];
const artists = Array.from(
  new Map(
    releases.map((release) => [
      release.artist,
      {
        name: release.artist,
        art: release.art,
        country: release.country,
        genre: release.genre,
        releaseTitle: release.title,
      },
    ]),
  ).values(),
);
const labels = [
  'Soundwave',
  'Lumi Music',
  'The Collective',
  'Echo Label',
  'Orbit Audio',
  'Indie House',
  'Nova Records',
  'Blue Note Studio',
  'Daylight Records',
  'Midnight Sound',
  'City Rhythm',
  'Golden Wave',
  'Moonlight Music',
  'Vinyl Garden',
  'Cloud Nine Records',
].map((name, index) => ({
  name,
  initials: name
    .split(' ')
    .map((word) => word[0])
    .join(''),
  color: index % 5,
}));
const catalogTabs = ['all', 'release', 'master', 'artist', 'label'] as const;
type CatalogTab = (typeof catalogTabs)[number];

export function ReleaseCatalog() {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const [activeTab, setActiveTab] = useState<CatalogTab>('all');
  const [filters, setFilters] = useState<Partial<Record<FilterKey, string[]>>>({});
  const [facetSearch, setFacetSearch] = useState<Partial<Record<FilterKey, string>>>({});
  const [expandedFacets, setExpandedFacets] = useState<Partial<Record<FilterKey, boolean>>>({});
  const [sort, setSort] = useState<ReleaseSort>('trending');
  const [view, setView] = useState<ReleaseView>('grid');
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const sortedArtists = useMemo(() => {
    const result = [...artists];
    if (sort === 'titleAsc') result.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'titleDesc') result.sort((a, b) => b.name.localeCompare(a.name));
    return result;
  }, [sort]);
  const sortedLabels = useMemo(() => {
    const result = [...labels];
    if (sort === 'titleAsc') result.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'titleDesc') result.sort((a, b) => b.name.localeCompare(a.name));
    return result;
  }, [sort]);
  const filtered = useMemo(() => {
    const matches = releases.filter((release, index) =>
      (Object.keys(filters) as FilterKey[]).every(
        (key) =>
          !filters[key]?.length || filters[key]?.includes(getFilterValue(release, key, index)),
      ),
    );
    if (sort === 'titleAsc') matches.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'titleDesc') matches.sort((a, b) => b.title.localeCompare(a.title));
    return matches;
  }, [filters, sort]);
  const resultTotal =
    activeTab === 'artist'
      ? sortedArtists.length
      : activeTab === 'label'
        ? sortedLabels.length
        : filtered.length;
  const totalPages = Math.max(1, Math.ceil(resultTotal / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const visibleArtists = sortedArtists.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const visibleLabels = sortedLabels.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const pageNumbers = Array.from(
    new Set(
      [1, 2, 3, 4, currentPage - 1, currentPage, currentPage + 1, totalPages].filter(
        (number) => number >= 1 && number <= totalPages,
      ),
    ),
  ).sort((a, b) => a - b);
  const selectedCount = Object.values(filters).reduce(
    (sum, values) => sum + (values?.length ?? 0),
    0,
  );
  const toggleFilter = (key: FilterKey, value: string) => {
    setFilters((current) => {
      const values = current[key] ?? [];
      return {
        ...current,
        [key]: values.includes(value)
          ? values.filter((item) => item !== value)
          : [...values, value],
      };
    });
    setPage(1);
  };
  const countOption = (facet: FilterKey, option: string) =>
    releases.filter((release, index) => {
      return (
        getFilterValue(release, facet, index) === option &&
        (Object.keys(filters) as FilterKey[]).every(
          (key) =>
            key === facet ||
            !filters[key]?.length ||
            filters[key]?.includes(getFilterValue(release, key, index)),
        )
      );
    }).length;
  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <h1 className={styles.heading}>Find Music on MCollection</h1>
        <div
          className={styles.tabs}
          role="tablist"
          aria-label={vi ? 'Loại danh mục' : 'Catalog type'}
          onKeyDown={(event) => {
            if (
              event.key !== 'ArrowRight' &&
              event.key !== 'ArrowLeft' &&
              event.key !== 'Home' &&
              event.key !== 'End'
            )
              return;
            event.preventDefault();
            const index = catalogTabs.indexOf(activeTab);
            const next =
              event.key === 'Home'
                ? 0
                : event.key === 'End'
                  ? catalogTabs.length - 1
                  : (index + (event.key === 'ArrowRight' ? 1 : -1) + catalogTabs.length) %
                    catalogTabs.length;
            setActiveTab(catalogTabs[next]);
            setPage(1);
            event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
          }}
        >
          {catalogTabs.map((tab) => (
            <button
              key={tab}
              id={`catalog-tab-${tab}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              aria-controls="catalog-panel"
              tabIndex={activeTab === tab ? 0 : -1}
              onClick={() => {
                setActiveTab(tab);
                setPage(1);
              }}
            >
              {tab === 'all' ? (vi ? 'Tất cả' : 'All') : tab[0].toUpperCase() + tab.slice(1)}
              {(tab === 'release' || tab === 'master') && <small>({releases.length})</small>}
              {tab === 'artist' && <small>({artists.length})</small>}
              {tab === 'label' && <small>({labels.length})</small>}
            </button>
          ))}
        </div>
        <div
          id="catalog-panel"
          role="tabpanel"
          aria-labelledby={`catalog-tab-${activeTab}`}
          tabIndex={0}
        >
          {activeTab === 'all' || activeTab === 'release' || activeTab === 'master' ? (
            <>
              <div className={styles.mockNotice}>
                {activeTab === 'master'
                  ? vi
                    ? 'Dữ liệu Master minh họa, hiện dùng chung dữ liệu với Release.'
                    : 'Sample Master data, currently shared with Release.'
                  : vi
                    ? 'Dữ liệu minh họa — danh mục release đang được phát triển.'
                    : 'Sample data — the release catalog is under development.'}
              </div>
              <div className={`${styles.layout} ${!filtersOpen ? styles.filtersHidden : ''}`}>
                <div
                  id="release-filters"
                  className={styles.sidebarWrap}
                  aria-hidden={!filtersOpen}
                  inert={!filtersOpen}
                >
                  <aside
                    className={styles.sidebar}
                    aria-label={vi ? 'Bộ lọc release' : 'Release filters'}
                  >
                    {selectedCount > 0 && (
                      <div className={styles.filterHeading}>
                        <button
                          type="button"
                          onClick={() => {
                            setFilters({});
                            setPage(1);
                          }}
                        >
                          {vi ? 'Xóa bộ lọc' : 'Clear filters'}
                        </button>
                      </div>
                    )}
                    {filterGroups.map((group) => {
                      const name = vi ? group.vi : group.en;
                      const search = (facetSearch[group.key] ?? '').trim().toLocaleLowerCase();
                      const matchingOptions = group.options.filter((option) =>
                        option.toLocaleLowerCase().includes(search),
                      );
                      const shownOptions = expandedFacets[group.key]
                        ? matchingOptions
                        : matchingOptions.slice(0, 5);
                      return (
                        <details key={group.key} open>
                          <summary>
                            {name} <span aria-hidden="true">⌄</span>
                          </summary>
                          {group.searchable && (
                            <div className={styles.facetSearch}>
                              <input
                                type="search"
                                value={facetSearch[group.key] ?? ''}
                                onChange={(event) =>
                                  setFacetSearch((current) => ({
                                    ...current,
                                    [group.key]: event.target.value,
                                  }))
                                }
                                aria-label={`${vi ? 'Tìm trong' : 'Search'} ${name}`}
                                placeholder={vi ? 'Tìm kiếm' : 'Search'}
                              />
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <circle cx="10.5" cy="10.5" r="7" />
                                <path d="m16 16 4.5 4.5" />
                              </svg>
                            </div>
                          )}
                          <div className={styles.options}>
                            {shownOptions.map((option) => (
                              <label key={option}>
                                <input
                                  type="checkbox"
                                  checked={filters[group.key]?.includes(option) ?? false}
                                  onChange={() => toggleFilter(group.key, option)}
                                />
                                <span>{option}</span>
                                <small>{countOption(group.key, option)}</small>
                              </label>
                            ))}
                            {matchingOptions.length === 0 && (
                              <p className={styles.noOptions}>
                                {vi ? 'Không có tùy chọn phù hợp.' : 'No matching options.'}
                              </p>
                            )}
                          </div>
                          {matchingOptions.length > 5 && (
                            <button
                              type="button"
                              className={styles.showMore}
                              aria-expanded={!!expandedFacets[group.key]}
                              onClick={() =>
                                setExpandedFacets((current) => ({
                                  ...current,
                                  [group.key]: !current[group.key],
                                }))
                              }
                            >
                              {expandedFacets[group.key]
                                ? vi
                                  ? 'Thu gọn'
                                  : 'Show less'
                                : vi
                                  ? 'Xem thêm'
                                  : 'Show more'}
                            </button>
                          )}
                        </details>
                      );
                    })}
                  </aside>
                </div>
                <div className={styles.results}>
                  <div className={styles.toolbar}>
                    <button
                      className={styles.filterButton}
                      type="button"
                      aria-expanded={filtersOpen}
                      aria-controls="release-filters"
                      onClick={() => setFiltersOpen(!filtersOpen)}
                    >
                      <svg
                        className={styles.filterIcon}
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {filtersOpen ? (
                          <path d="m15 18-6-6 6-6" />
                        ) : (
                          <>
                            <path d="M4 7h16M4 17h16" />
                            <circle cx="9" cy="7" r="2" fill="currentColor" stroke="none" />
                            <circle cx="15" cy="17" r="2" fill="currentColor" stroke="none" />
                          </>
                        )}
                      </svg>
                      {vi ? 'Bộ lọc' : 'Filters'}
                      {selectedCount ? ` (${selectedCount})` : ''}
                    </button>
                    <ReleaseSortMenu
                      value={sort}
                      vi={vi}
                      onChange={(value) => {
                        setSort(value);
                        setPage(1);
                      }}
                    />
                    <ReleaseViewMenu value={view} onChange={setView} vi={vi} />
                  </div>
                  <div className={styles.resultCount} aria-live="polite">
                    {filtered.length
                      ? `${(currentPage - 1) * pageSize + 1} – ${Math.min(currentPage * pageSize, filtered.length)} / ${filtered.length}`
                      : vi
                        ? 'Không có kết quả'
                        : 'No results'}
                  </div>
                  {visible.length ? (
                    view === 'compact' ? (
                      <div className={styles.compactWrap}>
                        <table className={styles.compactTable}>
                          <thead>
                            <tr>
                              <th scope="col">#</th>
                              <th scope="col">{vi ? 'Tên phát hành' : 'Title'}</th>
                              <th scope="col">{vi ? 'Nghệ sĩ' : 'Artist'}</th>
                              <th scope="col">{vi ? 'Năm' : 'Year'}</th>
                              <th scope="col">{vi ? 'Định dạng' : 'Format'}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {visible.map((release, index) => (
                              <tr key={release.title}>
                                <td>{(currentPage - 1) * pageSize + index + 1}</td>
                                <td>
                                  <strong>{release.title}</strong>
                                </td>
                                <td>{release.artist}</td>
                                <td>{release.year}</td>
                                <td>{release.format}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className={view === 'grid' ? styles.grid : styles.list}>
                        {visible.map((release) => (
                          <article className={styles.card} key={release.title}>
                            <div className={styles.artFrame}>
                              <div
                                className={`${styles.art} ${styles[`art${release.art}`]}`}
                                role="img"
                                aria-label={`${vi ? 'Ảnh minh họa cho' : 'Sample artwork for'} ${release.title}`}
                              />
                            </div>
                            <div className={styles.cardBody}>
                              <span className={styles.format}>{release.format}</span>
                              <h2>{release.title}</h2>
                              <p>{release.artist}</p>
                              <small>
                                {release.year} · {release.country}
                              </small>
                            </div>
                          </article>
                        ))}
                      </div>
                    )
                  ) : (
                    <div className={styles.empty}>
                      <strong>
                        {vi ? 'Không tìm thấy release phù hợp' : 'No matching releases found'}
                      </strong>
                      <p>{vi ? 'Hãy thử chọn bộ lọc khác.' : 'Try a different filter.'}</p>
                    </div>
                  )}
                  <div className={styles.paginationBar}>
                    <span className={styles.pageRange} aria-live="polite">
                      {filtered.length
                        ? `${(currentPage - 1) * pageSize + 1} – ${Math.min(currentPage * pageSize, filtered.length)} ${vi ? 'trong' : 'of'} ${filtered.length}`
                        : `0 – 0 ${vi ? 'trong' : 'of'} 0`}
                    </span>
                    <nav
                      className={styles.pagination}
                      aria-label={vi ? 'Phân trang' : 'Pagination'}
                    >
                      <button
                        type="button"
                        className={styles.pageArrow}
                        disabled={currentPage === 1}
                        aria-label={vi ? 'Trang trước' : 'Previous page'}
                        onClick={() => setPage(currentPage - 1)}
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
                            onClick={() => setPage(number)}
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
                        onClick={() => setPage(currentPage + 1)}
                      >
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      </button>
                    </nav>
                    <ReleasePageSize
                      value={pageSize}
                      vi={vi}
                      onChange={(value) => {
                        setPageSize(value);
                        setPage(1);
                      }}
                    />
                  </div>
                </div>
              </div>
            </>
          ) : activeTab === 'artist' ? (
            <>
              <div className={styles.mockNotice}>
                {vi
                  ? 'Nghệ sĩ và hình ảnh minh họa — danh mục chưa kết nối dữ liệu thật.'
                  : 'Sample artists and artwork — the catalog is not connected to live data.'}
              </div>
              <div className={styles.artistResults}>
                <div className={styles.toolbar}>
                  <ReleaseSortMenu
                    value={sort}
                    vi={vi}
                    onChange={(value) => {
                      setSort(value);
                      setPage(1);
                    }}
                  />
                  <ReleaseViewMenu value={view} onChange={setView} vi={vi} />
                </div>
                <div className={styles.resultCount} aria-live="polite">
                  {sortedArtists.length
                    ? `${(currentPage - 1) * pageSize + 1} – ${Math.min(currentPage * pageSize, sortedArtists.length)} / ${sortedArtists.length}`
                    : vi
                      ? 'Không có kết quả'
                      : 'No results'}
                </div>
                {view === 'compact' ? (
                  <div className={styles.compactWrap}>
                    <table className={styles.compactTable}>
                      <thead>
                        <tr>
                          <th scope="col">#</th>
                          <th scope="col">{vi ? 'Nghệ sĩ' : 'Artist'}</th>
                          <th scope="col">{vi ? 'Quốc gia' : 'Country'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleArtists.map((artist, index) => (
                          <tr key={artist.name}>
                            <td>{(currentPage - 1) * pageSize + index + 1}</td>
                            <td>
                              <strong>{artist.name}</strong>
                            </td>
                            <td>{artist.country}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div
                    className={
                      view === 'grid' ? `${styles.grid} ${styles.artistGrid}` : styles.list
                    }
                  >
                    {visibleArtists.map((artist) => (
                      <article key={artist.name} className={`${styles.card} ${styles.artistCard}`}>
                        <div className={styles.artFrame}>
                          <div
                            className={`${styles.art} ${styles[`art${artist.art}`]}`}
                            role="img"
                            aria-label={`${vi ? 'Ảnh minh họa cho' : 'Sample artwork for'} ${artist.name}`}
                          />
                        </div>
                        <div className={styles.cardBody}>
                          {view === 'list' && (
                            <span className={styles.format}>{vi ? 'Nghệ sĩ' : 'Artist'}</span>
                          )}
                          <h2>{artist.name}</h2>
                          {view === 'grid' ? (
                            <span className={styles.artistType}>{vi ? 'Nghệ sĩ' : 'Artist'}</span>
                          ) : (
                            <p className={styles.artistDescription}>
                              {vi
                                ? `${artist.name} là nghệ sĩ ${artist.genre} trong danh mục minh họa MCollection. Bản phát hành nổi bật: ${artist.releaseTitle}.`
                                : `${artist.name} is a ${artist.genre} artist in the MCollection sample catalog. Featured release: ${artist.releaseTitle}.`}
                            </p>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
                <div className={styles.paginationBar}>
                  <span className={styles.pageRange} aria-live="polite">
                    {sortedArtists.length
                      ? `${(currentPage - 1) * pageSize + 1} – ${Math.min(currentPage * pageSize, sortedArtists.length)} ${vi ? 'trong' : 'of'} ${sortedArtists.length}`
                      : `0 – 0 ${vi ? 'trong' : 'of'} 0`}
                  </span>
                  <nav className={styles.pagination} aria-label={vi ? 'Phân trang' : 'Pagination'}>
                    <button
                      type="button"
                      className={styles.pageArrow}
                      disabled={currentPage === 1}
                      aria-label={vi ? 'Trang trước' : 'Previous page'}
                      onClick={() => setPage(currentPage - 1)}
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
                          onClick={() => setPage(number)}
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
                      onClick={() => setPage(currentPage + 1)}
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                  </nav>
                  <ReleasePageSize
                    value={pageSize}
                    vi={vi}
                    onChange={(value) => {
                      setPageSize(value);
                      setPage(1);
                    }}
                  />
                </div>
              </div>
            </>
          ) : activeTab === 'label' ? (
            <>
              <div className={styles.mockNotice}>
                {vi
                  ? 'Hãng đĩa và hình ảnh minh họa – danh mục chưa kết nối dữ liệu thật.'
                  : 'Sample labels and artwork – the catalog is not connected to live data.'}
              </div>
              <div className={`${styles.artistResults} ${styles.labelResults}`}>
                <div className={styles.toolbar}>
                  <ReleaseSortMenu
                    value={sort}
                    vi={vi}
                    onChange={(value) => {
                      setSort(value);
                      setPage(1);
                    }}
                  />
                  <ReleaseViewMenu value={view} onChange={setView} vi={vi} />
                </div>
                {view === 'compact' ? (
                  <div className={styles.compactWrap}>
                    <table className={styles.compactTable}>
                      <thead>
                        <tr>
                          <th scope="col">#</th>
                          <th scope="col">{vi ? 'Hãng đĩa' : 'Label'}</th>
                          <th scope="col">{vi ? 'Mô tả' : 'Description'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleLabels.map((label, index) => (
                          <tr key={label.name}>
                            <td>{(currentPage - 1) * pageSize + index + 1}</td>
                            <td>
                              <strong>{label.name}</strong>
                            </td>
                            <td>
                              {vi
                                ? `${label.name} là hãng đĩa trong danh mục minh họa của MCollection.`
                                : `${label.name} is a label in the MCollection sample catalog.`}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div
                    className={view === 'grid' ? `${styles.grid} ${styles.labelGrid}` : styles.list}
                  >
                    {visibleLabels.map((label) => (
                      <article
                        key={label.name}
                        className={`${styles.card} ${styles.labelCard}`}
                        tabIndex={view === 'grid' ? 0 : undefined}
                      >
                        <div
                          className={`${styles.labelArtwork} ${styles[`labelColor${label.color}`]}`}
                          role="img"
                          aria-label={`${vi ? 'Logo minh họa của' : 'Sample logo for'} ${label.name}`}
                          data-label={label.name}
                        >
                          <span>{label.initials}</span>
                          <small>{label.name}</small>
                        </div>
                        {view === 'list' && (
                          <div className={styles.cardBody}>
                            <span className={styles.format}>Label</span>
                            <h2>{label.name}</h2>
                            <p className={styles.labelDescription}>
                              {vi
                                ? `${label.name} là hãng đĩa trong danh mục minh họa của MCollection.`
                                : `${label.name} is a label in the MCollection sample catalog.`}
                            </p>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
                <div className={styles.paginationBar}>
                  <span className={styles.pageRange} aria-live="polite">
                    {filtered.length
                      ? `${(currentPage - 1) * pageSize + 1} – ${Math.min(currentPage * pageSize, filtered.length)} ${vi ? 'trong' : 'of'} ${filtered.length}`
                      : `0 – 0 ${vi ? 'trong' : 'of'} 0`}
                  </span>
                  <nav className={styles.pagination} aria-label={vi ? 'Phân trang' : 'Pagination'}>
                    <button
                      type="button"
                      className={styles.pageArrow}
                      disabled={currentPage === 1}
                      aria-label={vi ? 'Trang trước' : 'Previous page'}
                      onClick={() => setPage(currentPage - 1)}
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
                          onClick={() => setPage(number)}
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
                      onClick={() => setPage(currentPage + 1)}
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                  </nav>
                  <ReleasePageSize
                    value={pageSize}
                    vi={vi}
                    onChange={(value) => {
                      setPageSize(value);
                      setPage(1);
                    }}
                  />
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
