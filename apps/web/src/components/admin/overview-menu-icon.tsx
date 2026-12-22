import type { OverviewSection } from './overview-sections';

export function OverviewMenuIcon({ name }: { name: OverviewSection | 'overview' }) {
  const icons: Record<OverviewSection | 'overview', React.ReactNode> = {
    'personal-collections': (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),
    overview: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    'applications-dashboard': (
      <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4.5h6M9 10l2 2 4-4M9 16h6" />
      </>
    ),
    'users-dashboard': (
      <>
        <path d="M3 20h18M5 17v-5m5 5V7m5 10v-3m4 3V4" />
      </>
    ),
    'users-list': (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-1a6 6 0 0 1 12 0v1M17 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 3 5" />
      </>
    ),
    roles: (
      <>
        <path d="M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-3Z" />
        <path d="m9 11 2 2 4-4" />
      </>
    ),
    permissions: (
      <>
        <circle cx="8" cy="12" r="3" />
        <path d="M11 12h10m-3 0v3m-3-3v2" />
      </>
    ),
    'catalog-dashboard': (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M7 16v-3m5 3V8m5 8v-5" />
      </>
    ),
    artists: (
      <>
        <circle cx="12" cy="8" r="3" />
        <path d="M5 20v-1a7 7 0 0 1 14 0v1M18 4l2-1v4" />
        <circle cx="17" cy="8" r="1" />
      </>
    ),
    'master-releases': (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),
    releases: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="3" />
        <path d="M5.6 5.6 9.9 10M14.1 14l4.3 4.4" />
      </>
    ),
    tracks: (
      <>
        <path d="M9 18V5l10-2v13M9 9l10-2" />
        <ellipse cx="6.5" cy="18" rx="2.5" ry="1.7" />
        <ellipse cx="16.5" cy="16" rx="2.5" ry="1.7" />
      </>
    ),
    labels: (
      <>
        <path d="M3 11V4h7l10 10-6 6L3 11Z" />
        <circle cx="7.5" cy="7.5" r="1" />
      </>
    ),
    genres: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
        <circle cx="8" cy="7" r="2" fill="var(--ui-surface)" />
        <circle cx="16" cy="12" r="2" fill="var(--ui-surface)" />
        <circle cx="10" cy="17" r="2" fill="var(--ui-surface)" />
      </>
    ),
    merchandise: (
      <>
        <path d="m8 4-4 2-2 4 3 2 2-2v10h10V10l2 2 3-2-2-4-4-2c-1 2-7 2-8 0Z" />
      </>
    ),
    'marketplace-dashboard': (
      <>
        <path d="M3 20h18M5 17v-6h4v6m3 0V8h4v9m3 0v-4h2v4" />
      </>
    ),
    stores: (
      <>
        <path d="M4 10v10h16V10M3 10l2-6h14l2 6c0 2-3 3-4 1-1 2-4 2-5 0-1 2-4 2-5 0-1 2-4 1-4-1ZM8 20v-6h5v6" />
      </>
    ),
    listings: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    ),
    'collections-dashboard': (
      <>
        <path d="M4 6h16M5 10h14M6 14h12M7 18h10" />
        <circle cx="12" cy="10" r="1" />
      </>
    ),
    'collection-items': (
      <>
        <rect x="3" y="5" width="12" height="14" rx="2" />
        <path d="M18 6h2v12h-2M8 8v8m3-8v8" />
      </>
    ),
    wishlists: (
      <path d="M20.8 8.7c0 4-8.8 10-8.8 10s-8.8-6-8.8-10a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z" />
    ),
    ratings: (
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
    ),
    'product-reviews': (
      <>
        <path d="M4 5h16v12H9l-5 3V5Z" />
        <path d="M8 9h8M8 13h5" />
      </>
    ),
    'commerce-dashboard': (
      <>
        <path d="M4 19V6h16v13H4ZM4 10h16M8 15h3m3 0h3" />
      </>
    ),
    orders: (
      <>
        <path d="M5 4h14v17l-2-1-2 1-3-1-3 1-2-1-2 1V4Z" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    ),
    payments: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 10h18M7 15h4" />
      </>
    ),
    'analytics-dashboard': (
      <>
        <path d="M4 20V4m0 16h16M7 15l4-4 3 2 5-6" />
        <path d="M16 7h3v3" />
      </>
    ),
    'user-analytics': (
      <>
        <circle cx="8" cy="8" r="3" />
        <path d="M3 20v-1a5 5 0 0 1 9-3m3 4v-5m3 5v-8m3 8v-3" />
      </>
    ),
    'catalog-analytics': (
      <>
        <circle cx="8" cy="9" r="5" />
        <circle cx="8" cy="9" r="1" />
        <path d="M4 20h16m-7-3v-3m3 3V9m3 8v-5" />
      </>
    ),
    'sales-analytics': (
      <>
        <path d="M4 20V5m0 15h16M7 16l4-4 3 2 5-6" />
        <path d="M17 8h2v2" />
        <circle cx="8" cy="7" r="2" />
      </>
    ),
    'artist-applications': (
      <>
        <circle cx="12" cy="7" r="4" />
        <path d="M4 21v-1a8 8 0 0 1 16 0v1M18 3v5m-2.5-2.5h5" />
      </>
    ),
    'seller-applications': (
      <>
        <path d="M4 10h16l-1 11H5L4 10ZM3 10l2-6h14l2 6M9 14v3m6-3v3" />
      </>
    ),
    reports: (
      <>
        <path d="M5 21V4m0 1h12l-2.5 4L17 13H5" />
      </>
    ),
    moderation: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    audit: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    ),
    notifications: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-2 7-2 9h16c0-2-2-2-2-9ZM10 21h4" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2" />
      </>
    ),
    profile: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-1a8 8 0 0 1 16 0v1" />
      </>
    ),
    security: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
      </>
    ),
    sessions: (
      <>
        <rect x="3" y="4" width="18" height="13" rx="2" />
        <path d="M8 21h8m-4-4v4" />
      </>
    ),
  };
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}
