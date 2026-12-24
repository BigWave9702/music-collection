'use client';
import { Input, Button } from '../ui/controls';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../language-provider';
import styles from './header-actions.module.css';
import dropdownMotion from '../ui/dropdown-motion.module.css';
import { additionalPages } from './additional-sections';

const pages = [
  ...additionalPages.map(([id, vi, en]) => [`${vi} / ${en}`, `/admin-preview/overview/${id}`]),
  ['Dashboard', '/admin-preview'],
  ['Báo cáo vi phạm / Reports', '/admin-preview/overview/reports'],
  ['Kiểm duyệt / Moderation', '/admin-preview/overview/moderation'],
  ['Nhật ký quản trị / Admin activity', '/admin-preview/overview/audit'],
  ['Thông báo / Notifications', '/admin-preview/overview/notifications'],
  ['Cấu hình hệ thống / System settings', '/admin-preview/overview/settings'],
  ['Hồ sơ tài khoản / Profile', '/admin-preview/overview/profile'],
  ['Bảo mật tài khoản / Security', '/admin-preview/overview/security'],
  ['Phiên và thiết bị / Sessions', '/admin-preview/overview/sessions'],
  [
    'Dashboard xét duyệt / Applications dashboard',
    '/admin-preview/overview/applications-dashboard',
  ],
  ['Đơn nghệ sĩ / Artist applications', '/admin-preview/overview/artist-applications'],
  ['Đơn người bán / Seller applications', '/admin-preview/overview/seller-applications'],
];
function Icon({ name }: { name: 'search' | 'mail' | 'bell' | 'close' }) {
  const paths = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m16 16 4 4" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-2 7-2 9h16c0-2-2-2-2-9ZM10 21h4" />
      </>
    ),
    close: <path d="m5 5 14 14M19 5 5 19" />,
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
export function HeaderSearch({ basePath = '/admin-preview' }: { basePath?: string }) {
  const { language } = useLanguage();
  const [phase, setPhase] = useState<'closed' | 'open' | 'closing'>('closed');
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function close() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('closed');
      trigger.current?.focus();
      return;
    }
    setPhase('closing');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setPhase('closed');
      trigger.current?.focus();
      timer.current = null;
    }, 200);
  }
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    if (phase !== 'open') return;
    input.current?.focus();
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape') close();
    }
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [phase]);
  const matches = pages.filter(([label, href]) =>
    `${label} ${href}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const pageUrl = (href: string) => {
    if (basePath === '/admin') {
      if (href === '/admin-preview') return '/admin/dashboard';
      if (href === '/admin-preview/overview/profile') return '/admin/profile/info';
      if (href === '/admin-preview/overview/roles') return '/admin/roles';
      if (href === '/admin-preview/overview/users-list') return '/admin/users';
      if (href.startsWith('/admin-preview/overview/'))
        return href.replace('/admin-preview/overview/', '/admin/profile/');
    }
    return href.replace(/^\/admin-preview/, basePath);
  };
  return (
    <>
      <Button
        ref={trigger}
        type="button"
        className={styles.iconButton}
        aria-label={language === 'vi' ? 'Tìm kiếm' : 'Search'}
        onClick={() => {
          setQuery('');
          setPhase('open');
        }}
      >
        <Icon name="search" />
      </Button>
      {phase !== 'closed' &&
        trigger.current?.closest('[data-admin-shell]') &&
        createPortal(
          <div
            className={`${styles.overlay} ${phase === 'closing' ? styles.closing : ''}`}
            onClick={close}
          >
            <section
              className={styles.dialog}
              role="dialog"
              aria-modal="true"
              aria-label={language === 'vi' ? 'Tìm kiếm trang' : 'Search pages'}
              onClick={(event) => event.stopPropagation()}
            >
              <div className={styles.searchBar}>
                <Input
                  ref={input}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={language === 'vi' ? 'Tìm kiếm trang...' : 'Search links...'}
                  aria-label={language === 'vi' ? 'Tìm kiếm trang' : 'Search pages'}
                />
                <Button
                  className={styles.closeSearch}
                  type="button"
                  aria-label={language === 'vi' ? 'Đóng' : 'Close'}
                  onClick={close}
                >
                  <Icon name="close" />
                </Button>
              </div>
              <div className={styles.searchResults}>
                <h3>{language === 'vi' ? 'Liên kết nhanh' : 'Quick Page Links'}</h3>
                {matches.length ? (
                  matches.map(([label, href]) => (
                    <Link href={pageUrl(href)} key={href} onClick={() => setPhase('closed')}>
                      <strong>{label}</strong>
                      <small>{pageUrl(href)}</small>
                    </Link>
                  ))
                ) : (
                  <p>
                    {language === 'vi'
                      ? 'Không tìm thấy trang phù hợp.'
                      : 'No matching pages found.'}
                  </p>
                )}
              </div>
            </section>
          </div>,
          trigger.current.closest('[data-admin-shell]')!,
        )}
    </>
  );
}
const messages = [
  ['MF', 'Michell Flintoff', 'You: Yesterday was great...', 'just now'],
  ['BA', 'Bianca Anderson', 'Nice looking dress you...', '5 mins ago'],
  ['AJ', 'Andrew Johnson', 'Sent a photo', '10 mins ago'],
  ['JC', 'Jolly Cummins', 'If I don’t like something', '5 days ago'],
  ['JM', 'Josh Macklow', 'Account update', '1 year ago'],
];
const notifications = [
  ['✦', 'Launch Admin', 'Just see the new admin!', '9:30 AM'],
  ['◷', 'Event Today', 'A reminder about your event', '9:15 AM'],
  ['⚙', 'Settings', 'Customize your dashboard', '4:36 PM'],
  ['✦', 'Launch Admin', 'Just see the new admin!', '9:30 AM'],
  ['◷', 'Event Today', 'A reminder about your event', '9:15 AM'],
];
export function HeaderInboxNotifications() {
  const { language } = useLanguage();
  const [open, setOpen] = useState<'mail' | 'bell' | null>(null);
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(null);
    }
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(null);
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  return (
    <div className={styles.actions} ref={container}>
      {(['mail', 'bell'] as const).map((kind) => (
        <div className={styles.popoverAnchor} key={kind}>
          <Button
            type="button"
            className={styles.iconButton}
            aria-label={
              kind === 'mail'
                ? language === 'vi'
                  ? 'Hộp thư'
                  : 'Inbox'
                : language === 'vi'
                  ? 'Thông báo'
                  : 'Notifications'
            }
            aria-expanded={open === kind}
            aria-haspopup="true"
            onClick={() => setOpen((current) => (current === kind ? null : kind))}
          >
            <Icon name={kind} />
            <span className={`${styles.badge} ${kind === 'bell' ? styles.pink : ''}`}>
              {kind === 'mail' ? 3 : 5}
            </span>
          </Button>
          {open === kind && (
            <section
              className={styles.popover}
              aria-label={kind === 'mail' ? 'Inbox' : 'Notifications'}
            >
              <div className={styles.popoverHeader}>
                <h3>
                  {kind === 'mail'
                    ? language === 'vi'
                      ? 'Hộp thư'
                      : 'Inbox'
                    : language === 'vi'
                      ? 'Thông báo'
                      : 'Notification'}
                </h3>
                <span className={styles.newBadge}>
                  {kind === 'mail' ? 3 : 5} {language === 'vi' ? 'mới' : 'new'}
                </span>
              </div>
              <p className={styles.demoNote}>
                {language === 'vi' ? 'Dữ liệu minh họa' : 'Sample data'}
              </p>
              <div className={`${styles.list} ${dropdownMotion.rows}`}>
                {(kind === 'mail' ? messages : notifications).map(
                  ([avatar, title, description, time], index) => (
                    <div className={styles.item} key={`${title}-${index}`}>
                      <span className={`${styles.avatar} ${styles[`tone${index % 5}`]}`}>
                        {avatar}
                      </span>
                      <div className={styles.itemText}>
                        <strong>{title}</strong>
                        <small>{description}</small>
                      </div>
                      <time>{time}</time>
                    </div>
                  ),
                )}
              </div>
            </section>
          )}
        </div>
      ))}
    </div>
  );
}

export function HeaderProfile() {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', key);
    };
  }, [open]);
  return (
    <div className={styles.popoverAnchor} ref={container}>
      <Button
        ref={trigger}
        type="button"
        className={styles.profileTrigger}
        aria-label={language === 'vi' ? 'Menu tài khoản' : 'Open profile menu'}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        JD
      </Button>
      {open && (
        <section
          className={`${styles.popover} ${styles.profilePanel}`}
          aria-label={language === 'vi' ? 'Thông tin tài khoản mẫu' : 'Sample user profile'}
        >
          <h3>{language === 'vi' ? 'Thông tin tài khoản' : 'User Profile'}</h3>
          <div className={styles.profileIdentity}>
            <span className={styles.profileAvatar}>JD</span>
            <div>
              <strong>Jonathan Deo</strong>
              <small>Admin</small>
              <small>info@example.com</small>
            </div>
          </div>
          <p className={styles.profileNote}>
            {language === 'vi' ? 'Tài khoản minh họa' : 'Sample account'}
          </p>
          <div className={styles.profileEntries}>
            <div>
              <span>♙</span>
              <div>
                <strong>{language === 'vi' ? 'Hồ sơ của tôi' : 'My Profile'}</strong>
                <small>{language === 'vi' ? 'Cài đặt tài khoản' : 'Account settings'}</small>
              </div>
            </div>
            <div>
              <span>▤</span>
              <div>
                <strong>{language === 'vi' ? 'Ghi chú' : 'My Notes'}</strong>
                <small>{language === 'vi' ? 'Ghi chú hằng ngày' : 'My Daily Notes'}</small>
              </div>
            </div>
            <div>
              <span>✓</span>
              <div>
                <strong>{language === 'vi' ? 'Công việc' : 'My Tasks'}</strong>
                <small>{language === 'vi' ? 'Công việc hằng ngày' : 'To-do and Daily tasks'}</small>
              </div>
            </div>
          </div>
          <Link className={styles.profileLogin} href="/login">
            {language === 'vi' ? 'Đến trang đăng nhập' : 'Go to sign in'}
          </Link>
        </section>
      )}
    </div>
  );
}
