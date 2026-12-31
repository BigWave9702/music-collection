'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { BrandMark } from '../brand-mark';
import { LanguageToggle, useLanguage } from '../language-provider';
import { ThemeToggle } from '../theme-provider';
import { useHeaderScrolled } from '../admin/use-header-scrolled';
import styles from './store-header.module.css';

const menus = [
  {
    label: 'Explore Discography',
    title: 'Khám phá danh mục',
    items: [
      'Tất cả phát hành',
      'Nghệ sĩ',
      'Album và phiên bản',
      'Hãng phát hành',
      'Thể loại',
      'Phát hành được sưu tập nhiều',
    ],
    itemsEn: [
      'All releases',
      'Artists',
      'Albums and editions',
      'Labels',
      'Genres',
      'Most collected releases',
    ],
  },
  {
    label: 'Shop Music',
    title: 'Mua nhạc',
    items: [
      'Tất cả sản phẩm',
      'Đĩa vinyl',
      'Đĩa CD',
      'Băng cassette',
      'Merchandise',
      'Danh sách mong muốn',
    ],
    itemsEn: ['All products', 'Vinyl', 'CDs', 'Cassettes', 'Merchandise', 'Wantlist'],
  },
  {
    label: 'Sell Music',
    title: 'Bán nhạc',
    items: [
      'Bắt đầu bán hàng',
      'Tạo tin bán',
      'Quản lý cửa hàng',
      'Quản lý đơn hàng',
      'Hướng dẫn người bán',
    ],
    itemsEn: ['Start selling', 'Create listing', 'Manage store', 'Manage orders', 'Seller guide'],
  },
  {
    label: 'Community',
    title: 'Cộng đồng',
    items: ['Bộ sưu tập', 'Danh sách', 'Đánh giá', 'Nghệ sĩ', 'Cộng đồng'],
    itemsEn: ['Collections', 'Lists', 'Reviews', 'Artists', 'Community'],
  },
  {
    label: 'Digs',
    title: 'Khám phá',
    items: ['Bài viết mới', 'Phỏng vấn nghệ sĩ', 'Câu chuyện âm nhạc', 'Gợi ý khám phá'],
    itemsEn: ['Latest articles', 'Artist interviews', 'Music stories', 'Discover'],
    end: true,
  },
];

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function StoreHeader({
  overlay = false,
  sticky = false,
}: {
  overlay?: boolean;
  sticky?: boolean;
}) {
  const { language } = useLanguage();
  const pathname = usePathname();
  const scrolled = useHeaderScrolled();
  const navigationRef = useRef<HTMLElement>(null);
  const vi = language === 'vi';
  useEffect(() => {
    const closeOnOutside = (event: PointerEvent) => {
      const openMenu = navigationRef.current?.querySelector<HTMLDetailsElement>('details[open]');
      if (openMenu && event.target instanceof Node && !openMenu.contains(event.target))
        openMenu.open = false;
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const openMenu = navigationRef.current?.querySelector<HTMLDetailsElement>('details[open]');
      if (!openMenu) return;
      openMenu.open = false;
      openMenu.querySelector<HTMLElement>('summary')?.focus();
    };
    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);
  return (
    <header
      className={styles.header}
      data-overlay={overlay || undefined}
      data-sticky={sticky || undefined}
      data-scrolled={scrolled || undefined}
      data-home={pathname === '/' || undefined}
    >
      <div className={styles.topbar}>
        <Link
          href="/"
          className={styles.brand}
          aria-label={vi ? 'MCollection - Trang chủ' : 'MCollection - Home'}
        >
          <BrandMark className={styles.mark} />
          <span>MCollection</span>
        </Link>
        <div className={styles.search} role="search">
          <label htmlFor="store-search" className={styles.visuallyHidden}>
            {vi ? 'Tìm kiếm nghệ sĩ, album và hơn thế nữa' : 'Search artists, albums and more'}
          </label>
          <input
            id="store-search"
            type="search"
            placeholder={vi ? 'Tìm nghệ sĩ, album...' : 'Search artists, albums...'}
            disabled
            aria-describedby="store-search-help"
          />
          <span id="store-search-help" className={styles.visuallyHidden}>
            {vi ? 'Tính năng tìm kiếm đang được phát triển.' : 'Search is under development.'}
          </span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="7" />
            <path d="m16 16 4.5 4.5" />
          </svg>
        </div>
        <div className={styles.accountActions}>
          {pathname !== '/' && <ThemeToggle className={styles.themeToggle} />}
          <LanguageToggle />
          <button
            type="button"
            className={styles.cart}
            disabled
            aria-label={vi ? 'Giỏ hàng đang được phát triển' : 'Cart is under development'}
            title={vi ? 'Giỏ hàng đang được phát triển' : 'Cart is under development'}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M2 3h2.2l1.8 10.3a2 2 0 0 0 2 1.7h9.8a2 2 0 0 0 1.9-1.4L22 6H6.1l-.4-2A1.2 1.2 0 0 0 4.5 3H2Zm6 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
            </svg>
          </button>
          <Link className={styles.login} href="/login">
            {vi ? 'Đăng ký / Đăng nhập' : 'Sign Up / Log In'}
          </Link>
        </div>
      </div>
      <nav
        ref={navigationRef}
        className={styles.navigation}
        aria-label={vi ? 'Điều hướng cửa hàng' : 'Store navigation'}
      >
        {menus.map((menu) => (
          <details
            name="store-navigation"
            key={menu.label}
            className={`${styles.menu} ${menu.end ? styles.lastMenu : ''}`}
          >
            <summary>
              {vi ? menu.title : menu.label}
              <Chevron />
            </summary>
            <div className={styles.dropdown}>
              <strong>{vi ? menu.title : menu.label}</strong>
              <ul className={styles.submenu}>
                {(vi ? menu.items : menu.itemsEn).map((item, index) => (
                  <li key={item}>
                    {menu.label === 'Explore Discography' && index === 0 ? (
                      <Link
                        href="/releases"
                        onClick={(event) => {
                          const menuElement = event.currentTarget.closest('details');
                          if (menuElement) menuElement.open = false;
                        }}
                      >
                        {item}
                      </Link>
                    ) : (
                      <button type="button" disabled>
                        {item}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              <p>
                {vi ? 'Các mục đang được phát triển.' : 'These sections are under development.'}
              </p>
            </div>
          </details>
        ))}
      </nav>
    </header>
  );
}
