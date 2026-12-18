'use client';

import Link from 'next/link';
import { useState } from 'react';
import styles from './component-gallery.module.css';
import { ThemeToggle } from '../theme-provider';
import { LanguageToggle, useLanguage } from '../language-provider';
import { BrandMark } from '../brand-mark';
import { ComponentMenuIcon } from './component-menu-icon';
import { useHeaderScrolled } from './use-header-scrolled';
import { useSidebarScroll } from './use-sidebar-scroll';
import { SortableMenu } from './sidebar-customization';
import { HeaderSearch, HeaderInboxNotifications, HeaderProfile } from './header-actions';
import { FormLayouts, FormCustom, FormValidation } from './form-examples';
import { OrdersExample } from './orders-example';
import { Breadcrumb } from '../ui/breadcrumb';

const colors = ['Primary', 'Secondary', 'Success', 'Warning', 'Info', 'Error'] as const;
const menu = [
  { label: 'Badge', slug: 'badge' },
  { label: 'Button', slug: 'buttons' },
  { label: 'Input', slug: 'input' },
  { label: 'Form Layouts', slug: 'form-layouts' },
  { label: 'Form Custom', slug: 'form-custom' },
  { label: 'Form Validation', slug: 'form-validation' },
  { label: 'Orders Table', slug: 'orders-table' },
];
function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={styles.panel}>
      <h2>{title}</h2>
      <div className={styles.panelContent}>{children}</div>
    </section>
  );
}
function BadgePage() {
  return (
    <>
      <Panel title="Default Badge">
        <div className={styles.row}>
          {colors.map((c) => (
            <span key={c} className={`${styles.badge} ${styles[c.toLowerCase()]}`}>
              {c}
            </span>
          ))}
        </div>
      </Panel>
      <Panel title="Outline Badge">
        <div className={styles.row}>
          {colors.map((c) => (
            <span
              key={c}
              className={`${styles.badge} ${styles.outline} ${styles[c.toLowerCase()]}`}
            >
              {c}
            </span>
          ))}
        </div>
      </Panel>
      <Panel title="Link Badge">
        <div className={styles.row}>
          {colors.map((c, i) => (
            <span
              key={c}
              className={`${styles.badge} ${styles.outline} ${styles[c.toLowerCase()]}`}
            >
              Badge {i + 1}
            </span>
          ))}
        </div>
      </Panel>
      <Panel title="Badge With Icon Text">
        <div className={styles.row}>
          {['2 minutes ago', '3 days ago', '4 minutes ago', '6 days ago', '10 days ago'].map(
            (c, i) => (
              <span key={c} className={`${styles.badge} ${styles[colors[i].toLowerCase()]}`}>
                ◷ {c}
              </span>
            ),
          )}
        </div>
      </Panel>
      <Panel title="Icon Badge">
        <div className={styles.row}>
          {colors.map((c, i) => (
            <span key={c} className={`${styles.badge} ${styles[c.toLowerCase()]}`}>
              {['✉', '★', '✓', '!', 'i', '×'][i]}
            </span>
          ))}
        </div>
      </Panel>
    </>
  );
}
function ButtonPage() {
  return (
    <>
      {[
        ['Basic Button', 'solid'],
        ['Outline Button', 'outline'],
        ['Ghost Button', 'ghost'],
      ].map(([title, variant]) => (
        <Panel key={title} title={title}>
          <div className={styles.row}>
            {colors.map((c) => (
              <button
                type="button"
                key={c}
                className={`${styles.demoButton} ${styles[variant]} ${styles[c.toLowerCase()]}`}
              >
                {c}
              </button>
            ))}
          </div>
        </Panel>
      ))}
      <Panel title="Button With Icon">
        <div className={styles.row}>
          {[
            'Login with email',
            'Shop now',
            'Signup now',
            'Live event',
            'Create project',
            'Login now',
          ].map((c, i) => (
            <button
              type="button"
              key={c}
              className={`${styles.demoButton} ${styles.solid} ${styles[colors[i].toLowerCase()]}`}
            >
              ✦ {c}
            </button>
          ))}
        </div>
      </Panel>
      <Panel title="Loading Button">
        <div className={styles.row}>
          {colors.map((c) => (
            <button
              type="button"
              disabled
              key={c}
              className={`${styles.demoButton} ${styles.solid} ${styles[c.toLowerCase()]}`}
            >
              ◌ Please wait
            </button>
          ))}
        </div>
      </Panel>
    </>
  );
}
function Fields({ disabled = false }: { disabled?: boolean }) {
  return (
    <div className={styles.formGrid}>
      {['Name', 'Email', 'Password'].map((field) => (
        <label key={field}>
          {field}
          <input
            type={field === 'Password' ? 'password' : 'text'}
            autoComplete={field === 'Password' ? 'new-password' : 'off'}
            placeholder={field}
            disabled={disabled}
          />
        </label>
      ))}
    </div>
  );
}
function InputPage() {
  const [otp, setOtp] = useState('');
  return (
    <>
      <Panel title="General Input">
        <div className={styles.formGrid}>
          {['Name', 'Company', 'Email', 'Password'].map((field) => (
            <input
              key={field}
              type={field === 'Password' ? 'password' : 'text'}
              autoComplete={field === 'Password' ? 'new-password' : 'off'}
              placeholder={field}
              aria-label={field}
            />
          ))}
        </div>
      </Panel>
      <Panel title="Input With Label">
        <Fields />
      </Panel>
      <Panel title="Input With Button">
        <Fields />
        <div className={styles.formActions}>
          <button
            type="button"
            className={`${styles.demoButton} ${styles.solid} ${styles.primary}`}
          >
            Submit
          </button>
          <button
            type="button"
            className={`${styles.demoButton} ${styles.outline} ${styles.error}`}
          >
            Cancel
          </button>
        </div>
      </Panel>
      <Panel title="Disable Input">
        <Fields disabled />
      </Panel>
      <Panel title="Default Textarea">
        <textarea aria-label="Message" placeholder="Type your message here." />
      </Panel>
      <Panel title="Textarea with Label">
        <label className={styles.label}>
          Your Message
          <textarea placeholder="Type your message here." />
        </label>
        <p className={styles.help}>Your message will be copied to the support team.</p>
      </Panel>
      <Panel title="Form Textarea">
        <label className={styles.label}>
          Bio
          <textarea placeholder="Tell us a little bit about yourself" />
        </label>
        <p className={styles.help}>You can mention other users and organizations.</p>
        <div className={styles.formActions}>
          <button
            type="button"
            className={`${styles.demoButton} ${styles.solid} ${styles.primary}`}
          >
            Submit
          </button>
        </div>
      </Panel>
      <Panel title="OTP Input">
        <input
          className={styles.otp}
          aria-label="Mã xác minh"
          inputMode="numeric"
          maxLength={6}
          placeholder="000000"
        />
      </Panel>
      <Panel title="OTP Input Separator">
        <input
          className={styles.otp}
          aria-label="Mã xác minh có dấu phân cách"
          inputMode="numeric"
          maxLength={6}
          placeholder="000000"
        />
      </Panel>
      <Panel title="Controlled OTP Input">
        <input
          className={styles.otp}
          aria-label="Mã xác minh có kiểm soát"
          inputMode="numeric"
          maxLength={6}
          placeholder="000000"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
        />
        <p className={styles.help}>Enter your one-time password.</p>
      </Panel>
    </>
  );
}
export function ComponentGallery({ kind }: { kind: string }) {
  const scrolled = useHeaderScrolled();
  const sidebarScroll = useSidebarScroll();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const title = menu.find((item) => item.slug === kind)?.label ?? '';
  return (
    <div className={styles.shell}>
      <aside className={styles.rail}>
        <BrandMark className={styles.logo} />
        <span>◈</span>
        <span>▤</span>
        <span>♧</span>
        <span>▧</span>
        <span>☷</span>
        <span className={styles.current}>⊞</span>
      </aside>
      <aside
        id="admin-sidebar"
        onScroll={sidebarScroll.onScroll}
        className={`${styles.sidebar} ${open ? styles.sidebarOpen : ''} ${sidebarScroll.scrolling ? styles.scrolling : ''}`}
      >
        <Link className={styles.dashboardLink} href="/admin-preview">
          ← Dashboard
        </Link>
        <h3>{t('Thành phần mẫu')}</h3>
        <nav aria-label="Các thành phần giao diện">
          <SortableMenu
            storageKey="mcollection-menu-components"
            label="Components"
            items={menu.map((item) => ({
              id: item.slug,
              label: item.label,
              content: (
                <Link
                  href={`/admin-preview/components/${item.slug}`}
                  className={item.slug === kind ? styles.active : ''}
                >
                  <ComponentMenuIcon kind={item.slug} />
                  <span>{item.label}</span>
                </Link>
              ),
            }))}
          />
        </nav>
        <p>{t('Thêm các trang khác sau khi đối chiếu mẫu.')}</p>
      </aside>
      <main className={`${styles.main} ${open ? styles.mainCollapsed : ''}`}>
        <header className={`${styles.header} ${scrolled ? styles.headerScrolled : ''}`}>
          <button
            className={styles.menuButton}
            onClick={() => setOpen(!open)}
            aria-label="Ẩn hoặc hiện thanh bên"
            aria-controls="admin-sidebar"
          >
            ☰
          </button>
          <Breadcrumb items={[{ label: 'Dashboard', href: '/admin-preview' }, { label: title }]} />
          <HeaderSearch />
          <div className={styles.right}>
            <ThemeToggle />
            <LanguageToggle />
            <HeaderInboxNotifications />
            <HeaderProfile />
          </div>
        </header>
        <div className={styles.content}>
          <p className={styles.preview}>{t('Giao diện mẫu · Chưa kết nối API')}</p>
          <div className={styles.titleBar}>
            <h1>{title === 'Badge' ? 'Badges' : title}</h1>
            <Breadcrumb
              items={[{ label: 'Dashboard', href: '/admin-preview' }, { label: title }]}
            />
          </div>
          {kind === 'badge' ? (
            <BadgePage />
          ) : kind === 'buttons' ? (
            <ButtonPage />
          ) : kind === 'input' ? (
            <InputPage />
          ) : kind === 'form-layouts' ? (
            <FormLayouts />
          ) : kind === 'form-custom' ? (
            <FormCustom />
          ) : kind === 'orders-table' ? (
            <OrdersExample />
          ) : (
            <FormValidation />
          )}
        </div>
      </main>
    </div>
  );
}
