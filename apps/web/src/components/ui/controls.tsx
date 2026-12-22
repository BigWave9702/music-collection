'use client';

import type { ComponentPropsWithRef } from 'react';
import styles from './controls.module.css';

export function Input({ type = 'text', className = '', ...props }: ComponentPropsWithRef<'input'>) {
  const rounded = !['checkbox', 'radio', 'file', 'hidden', 'range', 'color'].includes(type);
  return <input type={type} className={`${rounded ? styles.input : ''} ${className}`} {...props} />;
}

export function Range(props: Omit<ComponentPropsWithRef<'input'>, 'type'>) {
  return <input type="range" {...props} />;
}

export function Select(props: ComponentPropsWithRef<'select'>) {
  return <select {...props} />;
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
