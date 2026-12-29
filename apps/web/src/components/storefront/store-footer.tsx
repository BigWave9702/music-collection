'use client';

import { useLanguage } from '../language-provider';
import styles from './store-footer.module.css';

const columns = [
  {
    vi: 'Giới thiệu',
    en: 'About',
    items: [
      ['Bắt đầu', 'Get Started'],
      ['Về MCollection', 'About MCollection'],
      ['Danh mục âm nhạc', 'Discography'],
      ['Cửa hàng', 'Marketplace'],
      ['Bộ sưu tập', 'Collection'],
      ['Danh sách mong muốn', 'Wantlist'],
    ],
  },
  {
    vi: 'Cộng đồng',
    en: 'Community',
    items: [
      ['Quy tắc cộng đồng', 'Community Guidelines'],
      ['Nghệ sĩ', 'Artists'],
      ['Danh sách', 'Lists'],
      ['Đóng góp phát hành', 'Add Release'],
      ['Đánh giá', 'Reviews'],
    ],
  },
  {
    vi: 'Hỗ trợ & tài nguyên',
    en: 'Help & Resources',
    items: [
      ['Trung tâm trợ giúp', 'Help Center'],
      ['Hướng dẫn người bán', 'Seller Resources'],
      ['Hướng dẫn đóng góp', 'Submission Guidelines'],
      ['An toàn và tin cậy', 'Trust Center'],
      ['Diễn đàn', 'Forum'],
    ],
  },
];
const legal = [
  ['Chính sách cookie', 'Cookie Policy'],
  ['Điều khoản sử dụng', 'Terms of Service'],
  ['Chính sách bảo mật', 'Privacy Policy'],
  ['Khả năng tiếp cận', 'Accessibility'],
];
const social = [
  {
    name: 'Facebook',
    path: 'M13 22v-9h3l.5-4H13V6.8c0-1.1.3-1.8 1.8-1.8h1.9V1.4C16.4 1.3 15.3 1.2 14 1.2c-3.2 0-5.4 2-5.4 5.6V9H5v4h3.6v9z',
  },
  {
    name: 'Instagram',
    path: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.5-3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z',
  },
  {
    name: 'YouTube',
    path: 'M22 7.2a3 3 0 0 0-2.1-2.1C18 4.6 12 4.6 12 4.6s-6 0-7.9.5A3 3 0 0 0 2 7.2 31 31 0 0 0 1.5 12c0 1.6.2 3.3.5 4.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1c.3-1.5.5-3.2.5-4.8s-.2-3.3-.5-4.8zM10 15.2V8.8l5.5 3.2z',
  },
  {
    name: 'TikTok',
    path: 'M14 2h3.1c.2 2 1.3 3.3 3.4 3.5v3.1a7.3 7.3 0 0 1-3.4-1v6.9A5.5 5.5 0 1 1 12.4 9v3.2a2.3 2.3 0 1 0 1.6 2.2V2z',
  },
  {
    name: 'LinkedIn',
    path: 'M4.5 2A2.5 2.5 0 1 0 4.5 7a2.5 2.5 0 0 0 0-5zM2.5 9h4v12h-4V9zM9 9h3.8v1.6h.1A4.2 4.2 0 0 1 16.7 8c4 0 4.8 2.6 4.8 6V21h-4v-6.2c0-1.5 0-3.3-2.1-3.3s-2.5 1.6-2.5 3.2V21H9V9z',
  },
  {
    name: 'X',
    path: 'M3 3h4.5l5.2 6.9L18.6 3H21l-7.2 8.5L21.5 21H17l-5.7-7.5L4.9 21H2.5l7.8-9.2L3 3zm3.5 1.7 11.3 14.6h1L7.6 4.7H6.5z',
  },
];

export function StoreFooter() {
  const { language, setLanguage } = useLanguage();
  const vi = language === 'vi';
  const comingSoon = vi ? 'Tính năng đang được phát triển' : 'Coming soon';

  return (
    <footer className={styles.footer}>
      <div className={styles.content}>
        {columns.map((column) => (
          <section className={styles.column} key={column.en}>
            <h2>{vi ? column.vi : column.en}</h2>
            <ul>
              {column.items.map(([vietnamese, english]) => (
                <li key={english}>
                  <button type="button" disabled title={comingSoon}>
                    {vi ? vietnamese : english}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section
          className={styles.connect}
          aria-label={vi ? 'Kết nối với MCollection' : 'Connect with MCollection'}
        >
          <div className={styles.social}>
            {social.map((item) => (
              <button
                key={item.name}
                type="button"
                disabled
                aria-label={`${item.name} — ${comingSoon}`}
                title={`${item.name} — ${comingSoon}`}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={item.path} />
                </svg>
              </button>
            ))}
          </div>
          <h2>
            {vi ? 'Khám phá âm nhạc và cập nhật tin mới.' : 'Discover music and stay up to date.'}
          </h2>
          <label className={styles.visuallyHidden} htmlFor="newsletter-email">
            {vi ? 'Địa chỉ email' : 'Email address'}
          </label>
          <input
            id="newsletter-email"
            type="email"
            disabled
            placeholder={vi ? 'Nhập địa chỉ email' : 'Enter email address'}
            aria-describedby="newsletter-note"
          />
          <button className={styles.subscribe} type="button" disabled>
            {vi ? 'Đăng ký nhận tin' : 'Sign Up'}
          </button>
          <p id="newsletter-note" className={styles.note}>
            {vi
              ? 'Tính năng đăng ký nhận tin đang được phát triển.'
              : 'Newsletter signup is under development.'}
          </p>
          <div className={styles.appBadges} aria-label={vi ? 'Ứng dụng di động' : 'Mobile apps'}>
            <button type="button" disabled title={comingSoon}>
              <span>{vi ? 'Tải trên' : 'Download on the'}</span>
              <strong>App Store</strong>
            </button>
            <button type="button" disabled title={comingSoon}>
              <span>{vi ? 'Tải trên' : 'GET IT ON'}</span>
              <strong>Google Play</strong>
            </button>
          </div>
        </section>
      </div>
      <div className={styles.bottom}>
        <span>© MCollection</span>
        <div className={styles.legal}>
          {legal.map(([vietnamese, english]) => (
            <button key={english} type="button" disabled title={comingSoon}>
              {vi ? vietnamese : english}
            </button>
          ))}
        </div>
        <label className={styles.language}>
          <span aria-hidden="true">🌐</span>
          <span className={styles.visuallyHidden}>{vi ? 'Chọn ngôn ngữ' : 'Choose language'}</span>
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value === 'en' ? 'en' : 'vi')}
          >
            <option value="vi">Tiếng Việt</option>
            <option value="en">English</option>
          </select>
        </label>
      </div>
    </footer>
  );
}
