export const additionalGroups = {
  users: {
    vi: 'Người dùng và phân quyền',
    en: 'Users and permissions',
    icon: 'users',
    pages: [
      ['users-dashboard', 'Dashboard người dùng', 'Users dashboard'],
      ['users-list', 'Người dùng', 'Users'],
      ['roles', 'Vai trò', 'Roles'],
      ['permissions', 'Phân quyền', 'Permissions'],
    ],
  },
  catalog: {
    vi: 'Danh mục âm nhạc',
    en: 'Music catalog',
    icon: 'layers',
    pages: [
      ['catalog-dashboard', 'Dashboard danh mục', 'Catalog dashboard'],
      ['artists', 'Nghệ sĩ', 'Artists'],
      ['master-releases', 'Album và phát hành', 'Albums and master releases'],
      ['releases', 'Phiên bản phát hành', 'Release editions'],
      ['tracks', 'Danh sách bài hát', 'Tracklists'],
      ['labels', 'Hãng phát hành', 'Labels'],
      ['genres', 'Thể loại', 'Genres'],
      ['merchandise', 'Merchandise', 'Merchandise'],
    ],
  },
  marketplace: {
    vi: 'Cửa hàng và tin bán',
    en: 'Stores and listings',
    icon: 'bag',
    pages: [
      ['marketplace-dashboard', 'Dashboard cửa hàng', 'Marketplace dashboard'],
      ['stores', 'Cửa hàng', 'Stores'],
      ['listings', 'Tin bán', 'Listings'],
    ],
  },
  collections: {
    vi: 'Bộ sưu tập và đánh giá',
    en: 'Collections and reviews',
    icon: 'grid',
    pages: [
      ['collections-dashboard', 'Dashboard bộ sưu tập', 'Collections dashboard'],
      ['collection-items', 'Bộ sưu tập', 'Collections'],
      ['wishlists', 'Danh sách mong muốn', 'Wishlists'],
      ['ratings', 'Đánh giá phát hành', 'Release ratings'],
      ['product-reviews', 'Đánh giá tin bán', 'Product reviews'],
    ],
  },
  commerce: {
    vi: 'Đơn hàng và thanh toán',
    en: 'Orders and payments',
    icon: 'cash',
    pages: [
      ['commerce-dashboard', 'Dashboard đơn hàng', 'Orders dashboard'],
      ['orders', 'Đơn hàng', 'Orders'],
      ['payments', 'Thanh toán', 'Payments'],
    ],
  },
  analytics: {
    vi: 'Báo cáo và thống kê',
    en: 'Reports and analytics',
    icon: 'chart',
    pages: [
      ['analytics-dashboard', 'Dashboard báo cáo', 'Analytics dashboard'],
      ['user-analytics', 'Thống kê người dùng', 'User analytics'],
      ['catalog-analytics', 'Thống kê danh mục', 'Catalog analytics'],
      ['sales-analytics', 'Thống kê giao dịch', 'Sales analytics'],
    ],
  },
} as const;

export type AdditionalGroup = keyof typeof additionalGroups;
type AdditionalPageEntry = (typeof additionalGroups)[AdditionalGroup]['pages'][number];
type AdditionalPage = AdditionalPageEntry[0];
export const additionalPages: readonly AdditionalPageEntry[] = Object.values(
  additionalGroups,
).flatMap((group) => group.pages as readonly AdditionalPageEntry[]);
export const additionalSections = Object.fromEntries(
  additionalPages.map(([id, vi, en]) => [
    id,
    {
      vi,
      en,
      description: `Theo dõi ${vi.toLowerCase()} trên MCollection.`,
      descriptionEn: `View ${en.toLowerCase()} on MCollection.`,
      columns: ['Mã', 'Nội dung', 'Trạng thái', 'Cập nhật'],
      columnsEn: ['ID', 'Name', 'Status', 'Updated'],
    },
  ]),
) as Record<
  AdditionalPage,
  {
    vi: string;
    en: string;
    description: string;
    descriptionEn: string;
    columns: string[];
    columnsEn: string[];
  }
>;

const samples: Partial<Record<AdditionalPage, [string, string][]>> = {
  'users-list': [
    ['USR-001', 'Nguyễn Minh Anh'],
    ['USR-002', 'Trần Hoàng Nam'],
  ],
  roles: [
    ['ROLE-01', 'Admin'],
    ['ROLE-02', 'Artist'],
  ],
  permissions: [
    ['PERM-01', 'Quản lý danh mục / Manage catalog'],
    ['PERM-02', 'Xét duyệt / Review applications'],
  ],
  artists: [
    ['ART-001', 'Mây Lam'],
    ['ART-002', 'Nam Echo'],
  ],
  'master-releases': [
    ['ALB-001', 'Midnight Echoes'],
    ['ALB-002', 'Blue Horizon'],
  ],
  releases: [
    ['REL-001', 'Midnight Echoes · CD'],
    ['REL-002', 'Blue Horizon · Vinyl'],
  ],
  tracks: [
    ['TRK-001', '01 · First Light'],
    ['TRK-002', '02 · After Hours'],
  ],
  labels: [
    ['LBL-001', 'Moonlight Records'],
    ['LBL-002', 'Independent'],
  ],
  genres: [
    ['GEN-001', 'Hip Hop'],
    ['GEN-002', 'Jazz Rap'],
  ],
  merchandise: [
    ['MER-001', 'Midnight tour T-shirt'],
    ['MER-002', 'Blue Horizon poster'],
  ],
  stores: [
    ['ST-001', 'Vinyl Corner'],
    ['ST-002', 'The Record Room'],
  ],
  listings: [
    ['LST-001', 'Midnight Echoes · CD'],
    ['LST-002', 'Blue Horizon · Vinyl'],
  ],
  'collection-items': [
    ['COL-001', 'Nguyễn Minh Anh · 12'],
    ['COL-002', 'Trần Hoàng Nam · 8'],
  ],
  wishlists: [
    ['WIS-001', 'Blue Horizon · Vinyl'],
    ['WIS-002', 'Midnight Echoes · CD'],
  ],
  ratings: [
    ['RAT-001', 'Midnight Echoes · 5/5'],
    ['RAT-002', 'Blue Horizon · 4/5'],
  ],
  'product-reviews': [
    ['REV-001', 'Midnight Echoes · 5/5'],
    ['REV-002', 'Blue Horizon · 4/5'],
  ],
  orders: [
    ['ORD-001', 'Midnight Echoes · CD'],
    ['ORD-002', 'Blue Horizon · Vinyl'],
  ],
  payments: [
    ['PAY-001', 'ORD-001 · 250.000 ₫'],
    ['PAY-002', 'ORD-002 · 650.000 ₫'],
  ],
  'user-analytics': [
    ['STAT-01', 'Người dùng / Users · 2'],
    ['STAT-02', 'Nghệ sĩ / Artists · 2'],
  ],
  'catalog-analytics': [
    ['STAT-03', 'Album · 2'],
    ['STAT-04', 'Release · 2'],
  ],
  'sales-analytics': [
    ['STAT-05', 'Đơn hàng / Orders · 2'],
    ['STAT-06', 'Thanh toán / Payments · 2'],
  ],
};
export const additionalMockRows = Object.fromEntries(
  additionalPages.map(([id]) => [
    id,
    (
      samples[id] ?? [
        ['SAMPLE-01', 'MCollection'],
        ['SAMPLE-02', 'Midnight Echoes'],
      ]
    ).map(([code, name], index) => ({
      vi: [code, name, 'Minh họa', '17/12/2026'],
      en: [code, name, 'Sample', '17/12/2026'],
      statusColumn: 2,
      tone: index ? 'info' : 'success',
    })),
  ]),
);
