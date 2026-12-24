'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useLanguage } from '../language-provider';
import { Select } from './controls';
import { calendarDays, formatDate, parseDate, type CalendarDate } from './date-picker-utils';
import styles from './date-picker.module.css';

type DatePickerProps = {
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  disabled?: boolean;
  readOnly?: boolean;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

export function DatePicker({
  value,
  onChange,
  min,
  max,
  disabled = false,
  readOnly = false,
  'aria-invalid': invalid,
  'aria-describedby': describedBy,
}: DatePickerProps) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const popover = useRef<HTMLSpanElement>(null);
  const grid = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<{
    above: boolean;
    left: number;
    maxHeight?: number;
  } | null>(null);
  const [view, setView] = useState({ year: 2000, month: 1 });
  const [today, setToday] = useState('');
  const selected = parseDate(value);
  const minDate = min && parseDate(min) ? min : undefined;
  const maxDate = max && parseDate(max) ? max : undefined;
  const unavailable = (date: string) =>
    !parseDate(date) || !!((minDate && date < minDate) || (maxDate && date > maxDate));
  const weekStart = vi ? 1 : 0;
  const weekdays = vi
    ? ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
    : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const months = Array.from({ length: 12 }, (_, index) =>
    new Intl.DateTimeFormat(vi ? 'vi-VN' : 'en-US', { month: 'long' }).format(
      new Date(2020, index, 1),
    ),
  );
  const lowerYear = Math.min(minDate ? Number(minDate.slice(0, 4)) : 1900, view.year);
  const upperYear = Math.max(
    maxDate ? Number(maxDate.slice(0, 4)) : new Date().getFullYear() + 100,
    view.year,
  );
  const years = Array.from(
    { length: Math.max(1, upperYear - lowerYear + 1) },
    (_, index) => upperYear - index,
  );
  const display = selected
    ? `${String(selected.day).padStart(2, '0')}/${String(selected.month).padStart(2, '0')}/${selected.year}`
    : '';

  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      if (!root.current || !trigger.current || !popover.current) return;
      const anchor = trigger.current.getBoundingClientRect();
      const container = root.current.getBoundingClientRect();
      const panel = popover.current.getBoundingClientRect();
      const margin = 8;
      const below = Math.max(0, window.innerHeight - anchor.bottom - margin * 2);
      const above = Math.max(0, anchor.top - margin * 2);
      const naturalHeight =
        popover.current.scrollHeight + (panel.height - popover.current.clientHeight);
      const showAbove = naturalHeight > below && above > below;
      const available = showAbove ? above : below;
      const left =
        Math.max(margin, Math.min(anchor.left, window.innerWidth - panel.width - margin)) -
        container.left;
      const maxHeight = naturalHeight > available ? available : undefined;
      setPlacement((current) =>
        current?.above === showAbove && current.left === left && current.maxHeight === maxHeight
          ? current
          : { above: showAbove, left, maxHeight },
      );
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    const observer = new ResizeObserver(update);
    if (root.current) observer.observe(root.current);
    if (popover.current) observer.observe(popover.current);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      observer.disconnect();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  function show() {
    if (disabled || readOnly) return;
    const now = new Date();
    const current = { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
    const initial =
      selected ??
      (maxDate && formatDate(current) > maxDate ? parseDate(maxDate) : null) ??
      (minDate && formatDate(current) < minDate ? parseDate(minDate) : null) ??
      current;
    setPlacement(null);
    setToday(formatDate(current));
    setView({ year: initial.year, month: initial.month });
    setOpen(true);
  }
  function changeMonth(offset: number) {
    const date = new Date(0);
    date.setFullYear(view.year, view.month - 1 + offset, 1);
    if (date.getFullYear() >= 1 && date.getFullYear() <= 9999)
      setView({ year: date.getFullYear(), month: date.getMonth() + 1 });
  }
  function selectDay(date: CalendarDate) {
    const next = formatDate(date);
    if (unavailable(next)) return;
    onChange(next);
    setOpen(false);
    trigger.current?.focus();
  }
  function navigateDay(event: KeyboardEvent<HTMLButtonElement>, date: CalendarDate) {
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    if (!(event.key in offsets)) return;
    event.preventDefault();
    const next = new Date(0);
    next.setFullYear(date.year, date.month - 1, date.day + offsets[event.key]);
    next.setHours(12, 0, 0, 0);
    const target = { year: next.getFullYear(), month: next.getMonth() + 1, day: next.getDate() };
    const targetValue = formatDate(target);
    if (target.year < 1 || target.year > 9999 || unavailable(targetValue)) return;
    setView({ year: target.year, month: target.month });
    requestAnimationFrame(() =>
      grid.current?.querySelector<HTMLButtonElement>(`[data-date="${targetValue}"]`)?.focus(),
    );
  }

  return (
    <span className={styles.root} ref={root}>
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        disabled={disabled || readOnly}
        data-readonly={readOnly || undefined}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-haspopup="dialog"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onClick={() => (open ? setOpen(false) : show())}
      >
        <span className={display ? undefined : styles.placeholder}>
          {display || (vi ? 'Chọn ngày' : 'Select date')}
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M8 3v4m8-4v4M3 10h18" />
        </svg>
      </button>
      {open && (
        <span
          ref={popover}
          id={id}
          className={styles.popover}
          data-above={placement?.above || undefined}
          style={{
            visibility: placement ? 'visible' : 'hidden',
            left: placement?.left ?? 0,
            top: placement?.above ? 'auto' : 'calc(100% + 8px)',
            bottom: placement?.above ? 'calc(100% + 8px)' : 'auto',
            maxHeight: placement?.maxHeight,
            overflowY: placement?.maxHeight !== undefined ? 'auto' : undefined,
          }}
          role="dialog"
          aria-label={vi ? 'Chọn ngày' : 'Choose date'}
          onClick={(event) => event.preventDefault()}
        >
          <span className={styles.header}>
            <button
              type="button"
              className={styles.nav}
              aria-label={vi ? 'Tháng trước' : 'Previous month'}
              onClick={() => changeMonth(-1)}
            >
              ‹
            </button>
            <span className={styles.monthYear}>
              <Select
                aria-label={vi ? 'Tháng' : 'Month'}
                value={view.month}
                onChange={(event) =>
                  setView((current) => ({ ...current, month: Number(event.target.value) }))
                }
              >
                {months.map((name, index) => (
                  <option key={name} value={index + 1}>
                    {name}
                  </option>
                ))}
              </Select>
              <Select
                aria-label={vi ? 'Năm' : 'Year'}
                value={view.year}
                onChange={(event) =>
                  setView((current) => ({ ...current, year: Number(event.target.value) }))
                }
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </Select>
            </span>
            <button
              type="button"
              className={styles.nav}
              aria-label={vi ? 'Tháng sau' : 'Next month'}
              onClick={() => changeMonth(1)}
            >
              ›
            </button>
          </span>
          <span className={styles.weekdays} aria-hidden="true">
            {weekdays.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </span>
          <span
            ref={grid}
            className={styles.grid}
            role="grid"
            aria-label={`${months[view.month - 1]} ${view.year}`}
          >
            {Array.from({ length: 6 }, (_, row) => (
              <span className={styles.week} role="row" key={row}>
                {calendarDays(view.year, view.month, weekStart)
                  .slice(row * 7, row * 7 + 7)
                  .map((date) => {
                    const dateValue = formatDate(date);
                    return (
                      <span role="gridcell" aria-selected={value === dateValue} key={dateValue}>
                        <button
                          type="button"
                          data-date={dateValue}
                          className={`${styles.day} ${date.month !== view.month ? styles.outside : ''} ${value === dateValue ? styles.selected : ''} ${today === dateValue ? styles.today : ''}`}
                          disabled={unavailable(dateValue)}
                          aria-label={`${date.day}/${date.month}/${date.year}`}
                          onClick={() => selectDay(date)}
                          onKeyDown={(event) => navigateDay(event, date)}
                        >
                          {date.day}
                        </button>
                      </span>
                    );
                  })}
              </span>
            ))}
          </span>
          {value && (
            <button
              type="button"
              className={styles.clear}
              onClick={() => {
                onChange('');
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              {vi ? 'Xóa ngày' : 'Clear date'}
            </button>
          )}
        </span>
      )}
    </span>
  );
}
