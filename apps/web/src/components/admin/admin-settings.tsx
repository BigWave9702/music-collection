'use client';
import { Input, Button } from '../ui/controls';

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../language-provider';
import {
  defaultAdminPreferences,
  sidebarColors,
  useAdminPreferences,
  type SidebarColor,
} from './admin-preferences';
import styles from './admin-settings.module.css';
import dropdownMotion from '../ui/dropdown-motion.module.css';

export function AdminSettings() {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const { preferences, update } = useAdminPreferences();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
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
  const labels: Record<SidebarColor, string> = vi
    ? { blue: 'Xanh dương', purple: 'Tím', green: 'Xanh lá', orange: 'Cam', pink: 'Hồng' }
    : { blue: 'Blue', purple: 'Purple', green: 'Green', orange: 'Orange', pink: 'Pink' };
  return (
    <div className={styles.root} ref={root}>
      <Button
        ref={trigger}
        type="button"
        className={styles.trigger}
        aria-label={vi ? 'Cài đặt giao diện' : 'Display settings'}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M19 5l-1.4 1.4M6.4 17.6 5 19" />
          <circle cx="12" cy="12" r="7" />
        </svg>
      </Button>
      {open && (
        <section
          className={`${styles.panel} ${dropdownMotion.panel} ${dropdownMotion.rows}`}
          aria-label={vi ? 'Cài đặt giao diện' : 'Display settings'}
        >
          <div className={styles.heading}>
            <div>
              <h2>{vi ? 'Cài đặt giao diện' : 'Display settings'}</h2>
              <p>{vi ? 'Tùy chỉnh giao diện quản trị' : 'Customize your admin layout'}</p>
            </div>
            <Button
              type="button"
              className={styles.close}
              aria-label={vi ? 'Đóng' : 'Close'}
              onClick={() => {
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              ×
            </Button>
          </div>
          <fieldset className={styles.palette}>
            <legend>{vi ? 'Màu chủ đạo' : 'Accent color'}</legend>
            <div>
              {(Object.keys(sidebarColors) as SidebarColor[]).map((color) => (
                <Button
                  key={color}
                  type="button"
                  title={labels[color]}
                  aria-label={labels[color]}
                  aria-pressed={preferences.color === color}
                  className={styles.swatch}
                  style={{ backgroundColor: sidebarColors[color] }}
                  onClick={() => update({ ...preferences, color })}
                >
                  {preferences.color === color && <span aria-hidden="true">✓</span>}
                </Button>
              ))}
            </div>
          </fieldset>
          <label className={styles.setting}>
            <span>
              <strong>{vi ? 'Cố định thanh điều hướng' : 'Fixed navbar'}</strong>
              <small>
                {vi ? 'Giữ header khi cuộn trang' : 'Keep the header visible while scrolling'}
              </small>
            </span>
            <Input
              type="checkbox"
              role="switch"
              checked={preferences.fixedNavbar}
              onChange={(event) => update({ ...preferences, fixedNavbar: event.target.checked })}
            />
          </label>
          <Button
            type="button"
            className={styles.reset}
            onClick={() => update(defaultAdminPreferences)}
          >
            {vi ? 'Khôi phục mặc định' : 'Reset to defaults'}
          </Button>
        </section>
      )}
    </div>
  );
}
