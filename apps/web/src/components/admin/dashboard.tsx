'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import styles from './dashboard.module.css';
import { ThemeToggle } from '../theme-provider';
import { LanguageToggle, useLanguage } from '../language-provider';
import { BrandMark } from '../brand-mark';
import { useHeaderScrolled } from './use-header-scrolled';
import { useSidebarScroll } from './use-sidebar-scroll';
import { SortableMenu } from './sidebar-customization';
import { Breadcrumb } from '../ui/breadcrumb';
import { HeaderSearch, HeaderInboxNotifications, HeaderProfile } from './header-actions';
import { OverviewSectionPage } from './overview-section';
import { overviewSections, type OverviewSection } from './overview-sections';
import { OverviewMenuIcon } from './overview-menu-icon';
import { additionalGroups } from './additional-sections';

type IconName =
  | 'layers'
  | 'grid'
  | 'chart'
  | 'users'
  | 'bag'
  | 'search'
  | 'bell'
  | 'mail'
  | 'settings'
  | 'sun'
  | 'menu'
  | 'cash'
  | 'refresh'
  | 'sales';
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const shapes: Record<IconName, React.ReactNode> = {
    layers: (
      <>
        <path d="m3 8 9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5" />
      </>
    ),
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
      </>
    ),
    chart: (
      <>
        <path d="M4 20V10m6 10V4m6 16v-7m4 7H2" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5" />
      </>
    ),
    bag: (
      <>
        <rect x="4" y="7" width="16" height="14" rx="2" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m16 16 4 4" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-2 7-2 9h16c0-2-2-2-2-9ZM10 21h4" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2" />
      </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    cash: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M15 8H11a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-10v12" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 12a8 8 0 0 1-14 5M4 12A8 8 0 0 1 18 7M4 17v-4h4m12-6v4h-4" />
      </>
    ),
    sales: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 4v8l6 3M16 2v4h4" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {shapes[name]}
    </svg>
  );
}
const products = [
  ['MaterialM - Admin Dashboard Template', 'Mobile', '2,350', '$24,235'],
  ['MatDash - Admin Dashboard Template', 'Web App', '1,630', '$13,699'],
  ['Spike - Admin Dashboard Template', 'Website', '480', '$13,699'],
  ['Modernize - Admin Dashboard Template', 'Marketing', '874', '$10,250'],
  ['MaterialPro - Admin Dashboard Template', 'SSM', '3,715', '$36,400'],
];
function Card({
  title,
  children,
  className = '',
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { t } = useLanguage();
  return (
    <section className={`${styles.card} ${className}`}>
      <div className={styles.cardHeader}>
        <h2>{t(title)}</h2>
        <span aria-hidden="true">⋮</span>
      </div>
      {children}
    </section>
  );
}
function MiniStat({
  icon,
  label,
  value,
  delta,
  tone,
}: {
  icon: IconName;
  label: string;
  value: string;
  delta: string;
  tone: string;
}) {
  const { t } = useLanguage();
  return (
    <article className={`${styles.stat} ${styles[tone]}`}>
      <div className={styles.statIcon}>
        <Icon name={icon} />
      </div>
      <div>
        <strong>{value}</strong>
        <span className={styles.delta}>{delta}</span>
        <p>{t(label)}</p>
      </div>
    </article>
  );
}
function Graph() {
  return (
    <svg
      viewBox="0 0 600 190"
      className={styles.graph}
      preserveAspectRatio="none"
      role="img"
      aria-label="Biểu đồ minh họa lợi nhuận và chi phí"
    >
      <path d="M0 40H600M0 100H600M0 160H600" stroke="#37455a" strokeDasharray="3 4" />
      <path
        d="M0 138 C50 138 55 137 85 155 S125 171 150 170 H230 C260 170 265 100 300 100 H370 C410 100 415 35 450 40 S520 45 535 55 S575 125 600 120"
        fill="none"
        stroke="#03a9f4"
        strokeWidth="3"
      />
      <path
        d="M0 65 C70 65 75 145 125 145 S185 160 230 150 S270 115 305 119 S350 150 390 150 S430 110 470 110 H520 C560 110 570 68 600 68"
        fill="none"
        stroke="#536075"
        strokeWidth="2"
      />
    </svg>
  );
}
type MenuGroup = 'overview' | 'account' | 'community' | 'music' | 'commerce' | 'analytics';
const groupForSection = (value?: OverviewSection): MenuGroup => {
  if (value && ['profile', 'security', 'sessions'].includes(value)) return 'account';
  if (
    value &&
    ['applications-dashboard', 'artist-applications', 'seller-applications'].includes(value)
  )
    return 'community';
  const match = (
    Object.entries(additionalGroups) as [
      keyof typeof additionalGroups,
      (typeof additionalGroups)[keyof typeof additionalGroups],
    ][]
  ).find(([, item]) => item.pages.some((page) => page[0] === value))?.[0];
  if (match === 'users' || match === 'marketplace' || match === 'collections') return 'community';
  if (match === 'catalog') return 'music';
  return match ?? 'overview';
};

export function AdminDashboard({ section }: { section?: OverviewSection }) {
  const scrolled = useHeaderScrolled();
  const sidebarScroll = useSidebarScroll();
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountContainer = useRef<HTMLDivElement>(null);
  const accountTrigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!accountOpen) return;
    function handleOutside(event: PointerEvent) {
      if (!accountContainer.current?.contains(event.target as Node)) setAccountOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setAccountOpen(false);
        accountTrigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [accountOpen]);
  const [group, setGroup] = useState<MenuGroup>(() => groupForSection(section));
  useEffect(() => {
    setGroup(groupForSection(section));
  }, [section]);
  function selectGroup(next: MenuGroup) {
    setGroup(next);
    setOpen(window.matchMedia('(max-width: 1250px)').matches);
  }
  const groups = [
    { id: 'community', vi: 'Người dùng và cộng đồng', en: 'Users and community', icon: 'users' },
    { id: 'music', vi: 'Âm nhạc và dữ liệu', en: 'Music and catalog data', icon: 'layers' },
    {
      id: 'commerce',
      vi: additionalGroups.commerce.vi,
      en: additionalGroups.commerce.en,
      icon: 'cash',
    },
    {
      id: 'analytics',
      vi: additionalGroups.analytics.vi,
      en: additionalGroups.analytics.en,
      icon: 'chart',
    },
  ] as const;
  const menuSections =
    group === 'community'
      ? [
          {
            vi: 'Người dùng và phân quyền',
            en: 'Users and permissions',
            ids: additionalGroups.users.pages.map((page) => page[0]),
            storage: 'mcollection-users-menu',
          },
          {
            vi: 'Xét duyệt nghệ sĩ và người bán',
            en: 'Artist and seller applications',
            ids: [
              'applications-dashboard',
              'artist-applications',
              'seller-applications',
            ] as OverviewSection[],
            storage: 'mcollection-applications-menu',
          },
          {
            vi: 'Cửa hàng và tin bán',
            en: 'Stores and listings',
            ids: additionalGroups.marketplace.pages.map((page) => page[0]),
            storage: 'mcollection-marketplace-menu',
          },
          {
            vi: 'Bộ sưu tập',
            en: 'Collections',
            ids: additionalGroups.collections.pages.map((page) => page[0]),
            storage: 'mcollection-collections-menu',
          },
        ]
      : group === 'music'
        ? [
            {
              vi: 'Quản lý nghệ sĩ',
              en: 'Artist management',
              ids: ['artists'] as OverviewSection[],
              storage: 'mcollection-music-artists-menu',
            },
            {
              vi: 'Dữ liệu phân loại',
              en: 'Classification data',
              ids: ['labels', 'genres'] as OverviewSection[],
              storage: 'mcollection-music-classification-menu',
            },
            {
              vi: 'Danh mục âm nhạc',
              en: 'Music catalog',
              ids: additionalGroups.catalog.pages
                .map((page) => page[0])
                .filter((id) => !['artists', 'labels', 'genres'].includes(id)),
              storage: 'mcollection-music-catalog-menu',
            },
          ]
        : group === 'commerce' || group === 'analytics'
          ? [
              {
                vi: additionalGroups[group].vi,
                en: additionalGroups[group].en,
                ids: additionalGroups[group].pages.map((page) => page[0]),
                storage: `mcollection-${group}-menu`,
              },
            ]
          : [];
  const [metric, setMetric] = useState<'Profit' | 'Expenses'>('Profit');
  return (
    <div className={styles.shell}>
      <aside className={styles.rail}>
        <BrandMark className={styles.mark} />
        <button
          type="button"
          className={`${styles.railButton} ${group === 'overview' ? styles.railActive : ''}`}
          aria-label={language === 'vi' ? 'Tổng quan' : 'Overview'}
          title={language === 'vi' ? 'Tổng quan' : 'Overview'}
          aria-pressed={group === 'overview'}
          onClick={() => selectGroup('overview')}
        >
          <OverviewMenuIcon name="overview" />
        </button>
        {groups.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`${styles.railButton} ${group === item.id ? styles.railActive : ''}`}
            aria-label={language === 'vi' ? item.vi : item.en}
            title={language === 'vi' ? item.vi : item.en}
            aria-pressed={group === item.id}
            onClick={() => selectGroup(item.id)}
          >
            <Icon name={item.icon} />
          </button>
        ))}
      </aside>
      <aside id="admin-sidebar" className={`${styles.sidebar} ${open ? styles.sidebarOpen : ''}`}>
        <div
          onScroll={sidebarScroll.onScroll}
          className={`${styles.sidebarScroll} ${sidebarScroll.scrolling ? styles.scrolling : ''}`}
        >
          <div
            className={styles.mobileGroups}
            role="group"
            aria-label={language === 'vi' ? 'Nhóm menu' : 'Menu groups'}
          >
            <button
              type="button"
              aria-pressed={group === 'overview'}
              onClick={() => setGroup('overview')}
            >
              {language === 'vi' ? 'Tổng quan' : 'Overview'}
            </button>
            {groups.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={group === item.id}
                onClick={() => setGroup(item.id)}
              >
                {language === 'vi' ? item.vi : item.en}
              </button>
            ))}
          </div>
          {group === 'overview' ? (
            <>
              <div className={styles.sideTitle}>
                {language === 'vi' ? 'Dashboard tổng quan' : 'Overview dashboard'}
              </div>
              <nav aria-label={language === 'vi' ? 'Dashboard tổng quan' : 'Overview dashboard'}>
                <Link
                  href="/admin-preview"
                  className={`${styles.navItem} ${!section ? styles.active : ''}`}
                >
                  <OverviewMenuIcon name="overview" />
                  {language === 'vi' ? 'Tổng quan' : 'Overview'}
                </Link>
                <div className={styles.separator} />
                <div className={styles.sideTitle}>
                  {language === 'vi' ? 'Báo cáo vi phạm' : 'Reports and moderation'}
                </div>
                <SortableMenu
                  storageKey="mcollection-overview-moderation-menu"
                  fallbackStorageKey="mcollection-overview-menu"
                  label={language === 'vi' ? 'Báo cáo vi phạm' : 'Reports and moderation'}
                  items={(['reports', 'moderation'] as const).map((id) => ({
                    id,
                    label: language === 'vi' ? overviewSections[id].vi : overviewSections[id].en,
                    content: (
                      <Link
                        href={`/admin-preview/overview/${id}`}
                        className={`${styles.navItem} ${section === id ? styles.active : ''}`}
                      >
                        <OverviewMenuIcon name={id} />
                        {language === 'vi' ? overviewSections[id].vi : overviewSections[id].en}
                      </Link>
                    ),
                  }))}
                />
                <div className={styles.separator} />
                <div className={styles.sideTitle}>
                  {language === 'vi' ? 'Vận hành hệ thống' : 'System operations'}
                </div>
                <SortableMenu
                  storageKey="mcollection-overview-operations-menu"
                  fallbackStorageKey="mcollection-overview-menu"
                  label={language === 'vi' ? 'Vận hành hệ thống' : 'System operations'}
                  items={(['audit', 'notifications', 'settings'] as const).map((id) => ({
                    id,
                    label: language === 'vi' ? overviewSections[id].vi : overviewSections[id].en,
                    content: (
                      <Link
                        href={`/admin-preview/overview/${id}`}
                        className={`${styles.navItem} ${section === id ? styles.active : ''}`}
                      >
                        <OverviewMenuIcon name={id} />
                        {language === 'vi' ? overviewSections[id].vi : overviewSections[id].en}
                      </Link>
                    ),
                  }))}
                />
              </nav>
            </>
          ) : group !== 'account' ? (
            <nav aria-label={language === 'vi' ? 'Danh mục quản trị' : 'Administration menu'}>
              {menuSections.map((menu, index) => (
                <div key={menu.storage}>
                  {index > 0 && <div className={styles.separator} />}
                  <div className={styles.sideTitle}>{language === 'vi' ? menu.vi : menu.en}</div>
                  <SortableMenu
                    storageKey={menu.storage}
                    label={language === 'vi' ? menu.vi : menu.en}
                    items={menu.ids.map((id) => ({
                      id,
                      label: language === 'vi' ? overviewSections[id].vi : overviewSections[id].en,
                      content: (
                        <Link
                          href={`/admin-preview/overview/${id}`}
                          className={`${styles.navItem} ${section === id ? styles.active : ''}`}
                        >
                          <OverviewMenuIcon name={id} />
                          {language === 'vi' ? overviewSections[id].vi : overviewSections[id].en}
                        </Link>
                      ),
                    }))}
                  />
                </div>
              ))}
            </nav>
          ) : (
            <>
              <div className={styles.sideTitle}>{language === 'vi' ? 'Tài khoản' : 'Account'}</div>
              <nav aria-label={language === 'vi' ? 'Tài khoản' : 'Account'}>
                <SortableMenu
                  storageKey="mcollection-account-menu"
                  label="Account"
                  items={(['profile', 'security', 'sessions'] as const).map((id) => ({
                    id,
                    label: language === 'vi' ? overviewSections[id].vi : overviewSections[id].en,
                    content: (
                      <Link
                        href={`/admin-preview/overview/${id}`}
                        className={`${styles.navItem} ${section === id ? styles.active : ''}`}
                      >
                        <OverviewMenuIcon name={id} />
                        {language === 'vi' ? overviewSections[id].vi : overviewSections[id].en}
                      </Link>
                    ),
                  }))}
                />
              </nav>
            </>
          )}
          <div className={styles.separator} />
          <Link className={styles.componentLink} href="/admin-preview/components/badge">
            {t('Thành phần mẫu')}
          </Link>
        </div>
      </aside>
      <div
        ref={accountContainer}
        className={`${styles.accountFooter} ${open ? styles.accountSidebarToggled : ''}`}
      >
        {accountOpen && (
          <section
            id="sidebar-account-menu"
            className={styles.accountMenu}
            aria-label={language === 'vi' ? 'Menu tài khoản' : 'Account menu'}
          >
            <div className={styles.accountIdentity}>
              <span className={styles.accountAvatar} aria-hidden="true">
                JD
              </span>
              <span>
                <strong>Jonathan Deo</strong>
                <small>
                  {language === 'vi'
                    ? 'Quản trị viên · Dữ liệu mẫu'
                    : 'Administrator · Sample data'}
                </small>
              </span>
            </div>
            <div className={styles.accountMenuLinks}>
              {(['profile', 'security', 'sessions'] as const).map((id) => (
                <Link
                  href={`/admin-preview/overview/${id}`}
                  key={id}
                  onClick={() => {
                    setAccountOpen(false);
                    selectGroup('account');
                  }}
                >
                  <OverviewMenuIcon name={id} />
                  <span>
                    {language === 'vi' ? overviewSections[id].vi : overviewSections[id].en}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
        <button
          ref={accountTrigger}
          type="button"
          className={`${styles.accountButton} ${accountOpen ? styles.accountButtonActive : ''}`}
          aria-label={language === 'vi' ? 'Mở menu tài khoản' : 'Open account menu'}
          aria-haspopup="true"
          aria-expanded={accountOpen}
          aria-controls="sidebar-account-menu"
          onClick={() => setAccountOpen((current) => !current)}
        >
          <span className={styles.accountAvatar} aria-hidden="true">
            JD
          </span>
          <span className={styles.accountText}>
            <strong>Jonathan Deo</strong>
            <small>{language === 'vi' ? 'Quản trị viên · Mẫu' : 'Administrator · Sample'}</small>
          </span>
        </button>
      </div>
      <main className={`${styles.main} ${open ? styles.mainCollapsed : ''}`}>
        <header className={`${styles.topbar} ${scrolled ? styles.topbarScrolled : ''}`}>
          <button
            className={styles.iconButton}
            aria-label="Ẩn hoặc hiện thanh bên"
            aria-controls="admin-sidebar"
            onClick={() => setOpen(!open)}
          >
            <Icon name="menu" />
          </button>
          <Breadcrumb
            items={
              section
                ? [
                    { label: 'Dashboard', href: '/admin-preview' },
                    {
                      label:
                        language === 'vi'
                          ? overviewSections[section].vi
                          : overviewSections[section].en,
                    },
                  ]
                : [{ label: 'Dashboard' }]
            }
          />
          <HeaderSearch />
          <div className={styles.topRight}>
            <ThemeToggle />
            <LanguageToggle />
            <HeaderInboxNotifications />
            <HeaderProfile />
          </div>
        </header>
        {section ? (
          <OverviewSectionPage section={section} />
        ) : (
          <div className={styles.content}>
            <p className={styles.preview}>
              {t('Giao diện mẫu · Dữ liệu minh họa · Chưa kết nối tài khoản hoặc API')}
            </p>
            <div className={styles.summary}>
              <section className={styles.welcome}>
                <div>
                  <h1>{t('Welcome Jonathan Deo')}</h1>
                  <p>{t('Check all the statastics')}</p>
                  <div className={styles.welcomeMetrics}>
                    <div>
                      <strong>573</strong>
                      <small>{t('New Leads')}</small>
                    </div>
                    <div>
                      <strong>87%</strong>
                      <small>{t('Conversion')}</small>
                    </div>
                  </div>
                </div>
                <div className={styles.welcomeArtwork} aria-hidden="true">
                  ♫
                </div>
              </section>
              <MiniStat icon="sales" label="Sales" value="2358" delta="+23%" tone="pink" />
              <MiniStat icon="refresh" label="Refunds" value="434" delta="-12%" tone="purple" />
              <MiniStat icon="cash" label="Earnings" value="$245k" delta="+8%" tone="teal" />
            </div>
            <div className={styles.charts}>
              <Card title="Sales Profit" className={styles.salesCard}>
                <div className={styles.tabs}>
                  <button
                    className={metric === 'Profit' ? styles.selected : ''}
                    onClick={() => setMetric('Profit')}
                  >
                    {t('Profit')}
                  </button>
                  <button
                    className={metric === 'Expenses' ? styles.selected : ''}
                    onClick={() => setMetric('Expenses')}
                  >
                    {t('Expenses')}
                  </button>
                </div>
                <Graph />
                <div className={styles.months}>
                  {['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'].map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </div>
                <div className={styles.totals}>
                  <div>
                    <strong>{metric === 'Profit' ? '$63,489.50' : '$38,496.00'}</strong>
                    <span>{t('Profit this year')}</span>
                  </div>
                  <div>
                    <strong>$38,496.00</strong>
                    <span>{t('Profit this year')}</span>
                  </div>
                  <button disabled>{t('View Details')}</button>
                </div>
              </Card>
              <Card title="Product Sales">
                <div className={styles.donut}>
                  <div>
                    <strong>8364</strong>
                    <span>ϟ Best Seller</span>
                  </div>
                </div>
                <div className={styles.legend}>
                  <span>🔵 36% Modernize</span>
                  <span>🟢 17% Spike</span>
                  <span>🟣 22% Ample</span>
                  <span>🔴 31% MaterialM</span>
                </div>
                <p className={styles.note}>
                  {t('This is overview of the sales happened this month for the material website')}
                </p>
              </Card>
            </div>
            <div className={styles.secondary}>
              <Card title="Marketing Report">
                <div className={styles.report}>
                  <div>
                    <span>Google Ads</span>
                    <strong>+2.9k</strong>
                  </div>
                  <div>
                    <span>Referral</span>
                    <strong>1.22</strong>
                  </div>
                  <div>
                    <span>Organic</span>
                    <strong>24.3K</strong>
                  </div>
                </div>
                <div className={styles.bars}>
                  {[30, 50, 38, 64, 47, 78, 56, 90, 64, 76, 52, 83].map((n, i) => (
                    <i key={i} style={{ height: `${n}%` }} />
                  ))}
                </div>
              </Card>
              <Card title="Payments">
                <strong className={styles.big}>
                  12,389 <span className={styles.negative}>-3.8%</span>
                </strong>
                <p className={styles.muted}>{t('Last 7 days')}</p>
                <div className={styles.payment}>
                  <span>Paypal</span>
                  <strong>52%</strong>
                </div>
                <div className={styles.progress}>
                  <i />
                </div>
                <div className={styles.payment}>
                  <span>{t('Credit Card')}</span>
                  <strong>48%</strong>
                </div>
                <div className={`${styles.progress} ${styles.purpleProgress}`}>
                  <i />
                </div>
              </Card>
              <Card title="Annual Profit">
                <div className={styles.conversion}>
                  <span>{t('Conversion Rate')}</span>
                  <strong>18.4%</strong>
                </div>
                <div className={styles.payment}>
                  <span>
                    {t('Added to Cart')}
                    <br />
                    <small>5 clicks</small>
                  </span>
                  <strong>
                    $21,120.70 <span className={styles.positive}>+13.2%</span>
                  </strong>
                </div>
                <div className={styles.payment}>
                  <span>
                    {t('Reached to Checkout')}
                    <br />
                    <small>12 clicks</small>
                  </span>
                  <strong>
                    $16,100.00 <span className={styles.negative}>-7.4%</span>
                  </strong>
                </div>
              </Card>
            </div>
            <div className={styles.bottom}>
              <Card title="Top Performing Products">
                <div className={styles.tableWrap}>
                  <table>
                    <thead>
                      <tr>
                        {['Product Name', 'Category', 'Sales', 'Earnings'].map((x) => (
                          <th key={x}>{t(x)}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((row, i) => (
                        <tr key={row[0]}>
                          <td>
                            <span className={styles.productIcon}>
                              {['M', 'D', 'S', 'M', 'P'][i]}
                            </span>
                            {row[0]}
                          </td>
                          {row.slice(1).map((c) => (
                            <td key={c}>{c}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
              <Card title="Recent Transactions">
                {[
                  ['PayPal Transfer', 'Money added', '+$6,235'],
                  ['Wallet', 'Bill payment', '+$345'],
                  ['Credit Card', 'Money reversed', '+$2,235'],
                  ['Bank Transfer', 'Money added', '+$320'],
                  ['Refund', 'Bill payment', '-$32'],
                ].map((row, i) => (
                  <div className={styles.transaction} key={row[0]}>
                    <span className={styles.transactionIcon}>{['P', '◈', '▤', '▥', '↩'][i]}</span>
                    <span>
                      <strong>{row[0]}</strong>
                      <small>{t(row[1])}</small>
                    </span>
                    <b>{row[2]}</b>
                  </div>
                ))}
              </Card>
            </div>
          </div>
        )}
      </main>
      <div className={styles.floating}>
        <Icon name="settings" />
      </div>
    </div>
  );
}
