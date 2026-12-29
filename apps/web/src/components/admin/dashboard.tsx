'use client';
import { Button } from '../ui/controls';

import { createContext, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './dashboard.module.css';
import { ThemeToggle } from '../theme-provider';
import { LanguageToggle, useLanguage } from '../language-provider';
import { BrandMark } from '../brand-mark';
import { useHeaderScrolled } from './use-header-scrolled';
import { AdminSettings } from './admin-settings';
import { useAdminPreferences } from './admin-preferences';
import { useSidebarScroll } from './use-sidebar-scroll';
import { SortableMenu } from './sidebar-customization';
import { Breadcrumb } from '../ui/breadcrumb';
import { HeaderSearch, HeaderInboxNotifications } from './header-actions';
import { OverviewSectionPage } from './overview-section';
import { PersonalCollections, Profile } from './profile';
import { AccountSessions } from '../account-sessions';
import { ChangePassword } from './change-password';
import { RolesPage } from './roles-page';
import { UsersPage } from './users-page';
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
        stroke="var(--ui-primary)"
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
const adminSectionPath = (basePath: string, id: string) =>
  basePath === '/admin'
    ? id === 'roles'
      ? '/admin/roles'
      : id === 'users-list'
        ? '/admin/users'
        : `${basePath}/profile/${id === 'profile' ? 'info' : id}`
    : `${basePath}/overview/${id}`;
type MenuGroup = 'overview' | 'account' | 'community' | 'music' | 'commerce' | 'analytics';
const groupForSection = (value?: OverviewSection): MenuGroup => {
  if (value && ['profile', 'security', 'sessions', 'personal-collections'].includes(value))
    return 'account';
  if (value && ['artist-applications', 'seller-applications'].includes(value)) return 'community';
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

export const AccountProfileUpdateContext = createContext<
  ((profile: { displayName: string; email: string; avatarUrl?: string | null }) => void) | null
>(null);

export function AdminDashboard({
  section,
  basePath = '/admin-preview',
  user,
  children,
  usersSubpage,
}: {
  section?: OverviewSection;
  basePath?: string;
  user?: { displayName: string; email: string };
  children?: ReactNode;
  usersSubpage?: 'details' | 'edit' | 'create';
}) {
  const router = useRouter();
  const scrolled = useHeaderScrolled();
  const { preferences } = useAdminPreferences();
  const sidebarScroll = useSidebarScroll();
  const { t, language } = useLanguage();
  const [accountProfile, setAccountProfile] = useState<{
    displayName: string;
    email: string;
    avatarUrl?: string | null;
  } | null>(null);
  const userEmail = user?.email;
  useEffect(() => {
    if (!userEmail) {
      setAccountProfile(null);
      return;
    }
    const controller = new AbortController();
    const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
    fetch(`${base}/profile/me`, {
      credentials: 'include',
      cache: 'no-store',
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (data && !controller.signal.aborted) setAccountProfile(data.profile);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [userEmail]);
  const accountName = accountProfile?.displayName ?? user?.displayName ?? 'Jonathan Deo';
  const initials = user
    ? accountName
        .trim()
        .split(/\s+/)
        .slice(-2)
        .map((part) => part[0]?.toUpperCase())
        .join('')
    : 'JD';
  const avatar = accountProfile?.avatarUrl;
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError(false);
    try {
      const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
      const response = await fetch(`${base}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Logout failed');
      router.replace('/login');
      router.refresh();
    } catch {
      setLogoutError(true);
      setLoggingOut(false);
    }
  }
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
            ids: ['artist-applications', 'seller-applications'] as OverviewSection[],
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
    <div className={styles.shell} data-admin-shell>
      <aside className={styles.rail}>
        <BrandMark className={styles.mark} />
        <Button
          type="button"
          className={`${styles.railButton} ${group === 'overview' ? styles.railActive : ''}`}
          aria-label={language === 'vi' ? 'Tổng quan' : 'Overview'}
          title={language === 'vi' ? 'Tổng quan' : 'Overview'}
          aria-pressed={group === 'overview'}
          onClick={() => selectGroup('overview')}
        >
          <OverviewMenuIcon name="overview" />
        </Button>
        {groups.map((item) => (
          <Button
            key={item.id}
            type="button"
            className={`${styles.railButton} ${group === item.id ? styles.railActive : ''}`}
            aria-label={language === 'vi' ? item.vi : item.en}
            title={language === 'vi' ? item.vi : item.en}
            aria-pressed={group === item.id}
            onClick={() => selectGroup(item.id)}
          >
            <Icon name={item.icon} />
          </Button>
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
            <Button
              type="button"
              aria-pressed={group === 'overview'}
              onClick={() => setGroup('overview')}
            >
              {language === 'vi' ? 'Tổng quan' : 'Overview'}
            </Button>
            {groups.map((item) => (
              <Button
                key={item.id}
                type="button"
                aria-pressed={group === item.id}
                onClick={() => setGroup(item.id)}
              >
                {language === 'vi' ? item.vi : item.en}
              </Button>
            ))}
          </div>
          {group === 'overview' ? (
            <>
              <div className={styles.sideTitle}>
                {language === 'vi' ? 'Dashboard tổng quan' : 'Overview dashboard'}
              </div>
              <nav aria-label={language === 'vi' ? 'Dashboard tổng quan' : 'Overview dashboard'}>
                <Link
                  href={basePath === '/admin' ? '/admin/dashboard' : basePath}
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
                        href={adminSectionPath(basePath, id)}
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
                        href={adminSectionPath(basePath, id)}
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
                          href={adminSectionPath(basePath, id)}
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
                  items={(['profile', 'security', 'sessions', 'personal-collections'] as const).map(
                    (id) => ({
                      id,
                      label: language === 'vi' ? overviewSections[id].vi : overviewSections[id].en,
                      content: (
                        <Link
                          href={adminSectionPath(basePath, id)}
                          className={`${styles.navItem} ${section === id ? styles.active : ''}`}
                        >
                          <OverviewMenuIcon name={id} />
                          {language === 'vi' ? overviewSections[id].vi : overviewSections[id].en}
                        </Link>
                      ),
                    }),
                  )}
                />
              </nav>
            </>
          )}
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
                {avatar ? <img src={avatar} alt="" /> : initials}
              </span>
              <span>
                <strong>{accountName}</strong>
                <small>
                  {user
                    ? user.email
                    : language === 'vi'
                      ? 'Quản trị viên · Dữ liệu mẫu'
                      : 'Administrator · Sample data'}
                </small>
              </span>
            </div>
            <div className={styles.accountMenuLinks}>
              {(['profile', 'security', 'sessions'] as const).map((id) => (
                <Link
                  href={adminSectionPath(basePath, id)}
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
              <div className={styles.accountLogout}>
                <Button type="button" onClick={() => void logout()} disabled={loggingOut}>
                  <svg
                    aria-hidden="true"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M10 17v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2" />
                    <path d="M14 8l4 4-4 4M8 12h10" />
                  </svg>
                  <span>
                    {language === 'vi'
                      ? loggingOut
                        ? 'Đang đăng xuất…'
                        : 'Đăng xuất'
                      : loggingOut
                        ? 'Signing out…'
                        : 'Sign out'}
                  </span>
                </Button>
                {logoutError && (
                  <p role="alert">
                    {language === 'vi'
                      ? 'Không thể đăng xuất. Vui lòng thử lại.'
                      : 'Could not sign out. Please try again.'}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}
        <Button
          ref={accountTrigger}
          type="button"
          className={`${styles.accountButton} ${accountOpen ? styles.accountButtonActive : ''} ${section && groupForSection(section) === 'account' ? styles.accountButtonCurrent : ''}`}
          aria-label={language === 'vi' ? 'Mở menu tài khoản' : 'Open account menu'}
          aria-haspopup="true"
          aria-expanded={accountOpen}
          aria-controls="sidebar-account-menu"
          onClick={() => setAccountOpen((current) => !current)}
        >
          <span className={styles.accountAvatar} aria-hidden="true">
            {avatar ? <img src={avatar} alt="" /> : initials}
          </span>
          <span className={styles.accountText}>
            <strong>{accountName}</strong>
            <small>
              {user
                ? user.email
                : language === 'vi'
                  ? 'Quản trị viên · Mẫu'
                  : 'Administrator · Sample'}
            </small>
          </span>
        </Button>
      </div>
      <main className={`${styles.main} ${open ? styles.mainCollapsed : ''}`}>
        <header
          className={`${styles.topbar} ${preferences.fixedNavbar && scrolled ? styles.topbarScrolled : ''} ${!preferences.fixedNavbar ? styles.headerNotFixed : ''}`}
        >
          <Button
            className={styles.iconButton}
            aria-label="Ẩn hoặc hiện thanh bên"
            aria-controls="admin-sidebar"
            onClick={() => setOpen(!open)}
          >
            <Icon name="menu" />
          </Button>
          <Breadcrumb
            ellipsisLabel={language === 'vi' ? 'Các cấp điều hướng khác' : 'More breadcrumb levels'}
            items={
              section
                ? [
                    {
                      label: language === 'vi' ? 'Tổng quan' : 'Overview',
                      href: basePath === '/admin' ? '/admin/dashboard' : basePath,
                    },
                    ...(groupForSection(section) === 'account'
                      ? [{ label: language === 'vi' ? 'Tài khoản' : 'Account' }]
                      : []),
                    {
                      label:
                        language === 'vi'
                          ? overviewSections[section].vi
                          : overviewSections[section].en,
                      ...(usersSubpage ? { href: '/admin/users' } : {}),
                    },
                    ...(usersSubpage
                      ? [
                          {
                            label:
                              usersSubpage === 'create'
                                ? language === 'vi'
                                  ? 'Thêm tài khoản'
                                  : 'Add account'
                                : usersSubpage === 'edit'
                                  ? language === 'vi'
                                    ? 'Chỉnh sửa người dùng'
                                    : 'Edit user'
                                  : language === 'vi'
                                    ? 'Chi tiết người dùng'
                                    : 'User details',
                          },
                        ]
                      : []),
                  ]
                : [{ label: language === 'vi' ? 'Tổng quan' : 'Overview' }]
            }
          />
          <HeaderSearch basePath={basePath} />
          <div className={styles.topRight}>
            <ThemeToggle />
            <LanguageToggle />
            <HeaderInboxNotifications />
            <AdminSettings />
          </div>
        </header>
        {children !== undefined ? (
          <AccountProfileUpdateContext.Provider
            value={(profile) => {
              if (!user || profile.email === user.email) setAccountProfile(profile);
            }}
          >
            {children}
          </AccountProfileUpdateContext.Provider>
        ) : section ? (
          section === 'users-list' && user && basePath === '/admin' ? (
            <UsersPage />
          ) : section === 'roles' && user && basePath === '/admin' ? (
            <RolesPage />
          ) : section === 'profile' ? (
            <Profile user={user} onAccountChange={(profile) => setAccountProfile(profile)} />
          ) : section === 'security' && user ? (
            <ChangePassword />
          ) : section === 'sessions' && user ? (
            <AccountSessions embedded />
          ) : section === 'personal-collections' ? (
            <PersonalCollections />
          ) : (
            <OverviewSectionPage section={section} basePath={basePath} />
          )
        ) : (
          <div className={styles.content}>
            <p className={styles.preview}>
              {t('Giao diện mẫu · Dữ liệu minh họa · Chưa kết nối tài khoản hoặc API')}
            </p>
            <div className={styles.summary}>
              <section className={styles.welcome}>
                <div>
                  <h1>
                    {user
                      ? `${language === 'vi' ? 'Chào mừng' : 'Welcome'} ${accountName}`
                      : t('Welcome Jonathan Deo')}
                  </h1>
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
                  <Button
                    className={metric === 'Profit' ? styles.selected : ''}
                    onClick={() => setMetric('Profit')}
                  >
                    {t('Profit')}
                  </Button>
                  <Button
                    className={metric === 'Expenses' ? styles.selected : ''}
                    onClick={() => setMetric('Expenses')}
                  >
                    {t('Expenses')}
                  </Button>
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
                  <Button disabled>{t('View Details')}</Button>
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
      <Button
        type="button"
        className={styles.floating}
        aria-label={language === 'vi' ? 'Lên đầu trang' : 'Back to top'}
        title={language === 'vi' ? 'Lên đầu trang' : 'Back to top'}
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
              ? 'instant'
              : 'smooth',
          })
        }
      >
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </Button>
    </div>
  );
}
