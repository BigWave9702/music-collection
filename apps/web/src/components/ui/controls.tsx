'use client';

import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import styles from './controls.module.css';

export function Input({ type = 'text', className = '', ...props }: ComponentPropsWithRef<'input'>) {
  const rounded = !['checkbox', 'radio', 'file', 'hidden', 'range', 'color'].includes(type);
  return <input type={type} className={`${rounded ? styles.input : ''} ${className}`} {...props} />;
}

export function Range(props: Omit<ComponentPropsWithRef<'input'>, 'type'>) {
  return <input type="range" {...props} />;
}

export function Select({
  children,
  value,
  defaultValue,
  disabled,
  className = '',
  id,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  ...props
}: ComponentPropsWithRef<'select'>) {
  const options = Children.toArray(children).flatMap((child) => {
    if (
      !isValidElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>(
        child,
      ) ||
      child.type !== 'option'
    )
      return [];
    return [
      {
        value: String(child.props.value ?? child.props.children ?? ''),
        label: child.props.children,
        disabled: child.props.disabled,
      },
    ];
  });
  const [internalValue, setInternalValue] = useState(() =>
    String(defaultValue ?? options[0]?.value ?? ''),
  );
  const selectedValue = String(value ?? internalValue);
  const selectedIndex = options.findIndex((option) => option.value === selectedValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLSpanElement>(null);
  const native = useRef<HTMLSelectElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  const show = () => {
    if (!disabled) {
      setActive(Math.max(0, selectedIndex));
      setOpen(true);
    }
  };
  const choose = (index: number) => {
    const option = options[index];
    if (!option || option.disabled || !native.current) return;
    setInternalValue(option.value);
    native.current.value = option.value;
    native.current.dispatchEvent(new Event('change', { bubbles: true }));
    setOpen(false);
  };
  const keyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (event.key === 'Tab') {
      setOpen(false);
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        show();
        return;
      }
      const step = event.key === 'ArrowDown' ? 1 : -1;
      for (let index = active + step; index >= 0 && index < options.length; index += step) {
        if (!options[index].disabled) {
          setActive(index);
          break;
        }
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (open) choose(active);
      else show();
    } else if (open && (event.key === 'Home' || event.key === 'End')) {
      event.preventDefault();
      const indices = options.map((_, index) => index);
      if (event.key === 'End') indices.reverse();
      const index = indices.find((item) => !options[item].disabled);
      if (index !== undefined) setActive(index);
    }
  };

  return (
    <span className={`${styles.selectRoot} ${className}`} ref={root}>
      <select
        {...props}
        ref={(element) => {
          native.current = element;
          if (typeof ref === 'function') ref(element);
          else if (ref) ref.current = element;
        }}
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        className={styles.nativeSelect}
      >
        {children}
      </select>
      <button
        id={id}
        type="button"
        className={styles.selectTrigger}
        role="combobox"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={keyDown}
      >
        <span className={styles.selectValue}>{options[selectedIndex]?.label}</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <span
        id={listId}
        role="listbox"
        className={styles.selectMenu}
        data-state={open ? 'open' : 'closed'}
        aria-hidden={!open}
        inert={!open}
      >
        {options.map((option, index) => (
          <span
            id={`${listId}-${index}`}
            key={`${option.value}-${index}`}
            role="option"
            aria-selected={option.value === selectedValue}
            aria-disabled={option.disabled || undefined}
            className={styles.selectOption}
            data-active={active === index}
            onMouseEnter={() => setActive(index)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(index)}
          >
            <span className={styles.selectCheck} aria-hidden="true">
              {option.value === selectedValue ? '✓' : ''}
            </span>
            {option.label}
          </span>
        ))}
      </span>
    </span>
  );
}

export function Button({
  variant = 'unstyled',
  className = '',
  ...props
}: ComponentPropsWithRef<'button'> & {
  variant?: 'unstyled' | 'primary' | 'outline' | 'ghost' | 'icon';
}) {
  return (
    <button
      className={`${variant === 'unstyled' ? '' : `${styles.button} ${styles[variant]}`} ${className}`}
      {...props}
    />
  );
}
