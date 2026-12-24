'use client';
import React, { useId } from 'react';
import styles from './ui.module.css';
import { Button as BaseButton, Input as BaseInput, Select as BaseSelect } from './controls';
export { Range } from './controls';
export { DatePicker } from './date-picker';
export { PasswordInput } from '../password-input';
export { Breadcrumb } from './breadcrumb';
export type { BreadcrumbItem } from './breadcrumb';

type Tone = 'primary' | 'secondary' | 'success' | 'warning' | 'info' | 'error';
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'solid' | 'outline' | 'ghost';
  tone?: Tone;
};
export function Button({
  variant = 'solid',
  tone = 'primary',
  type = 'button',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      type={type}
      className={`${styles.button} ${styles[variant]} ${styles[tone]} ${className}`}
      {...props}
    />
  );
}
export function Badge({
  tone = 'primary',
  outline = false,
  children,
}: {
  tone?: Tone;
  outline?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span className={`${styles.badge} ${styles[tone]} ${outline ? styles.badgeOutline : ''}`}>
      {children}
    </span>
  );
}
export function Card({
  title,
  children,
  className = '',
}: {
  title?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`${styles.card} ${className}`}>
      {title && <h2 className={styles.cardTitle}>{title}</h2>}
      {children}
    </section>
  );
}
export function Input({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <BaseInput className={`${styles.input} ${className}`} {...props} />;
}
export function Textarea({
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${styles.input} ${styles.textarea} ${className}`} {...props} />;
}
export function Select({
  className = '',
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <BaseSelect className={`${styles.input} ${styles.select} ${className}`} {...props} />;
}
type FormFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
};
export function FormField({ label, error, hint, id: passedId, ...props }: FormFieldProps) {
  const generated = useId();
  const id = passedId ?? generated;
  const descriptionId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <Input id={id} aria-invalid={!!error} aria-describedby={descriptionId} {...props} />
      {error ? (
        <span id={`${id}-error`} className={styles.errorText}>
          {error}
        </span>
      ) : (
        hint && (
          <span id={`${id}-hint`} className={styles.hint}>
            {hint}
          </span>
        )
      )}
    </div>
  );
}
type ChoiceProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: React.ReactNode;
};
export function Checkbox({ label, className = '', ...props }: ChoiceProps) {
  return (
    <label className={`${styles.choice} ${className}`}>
      <input type="checkbox" {...props} />
      <span>{label}</span>
    </label>
  );
}
export function Radio({ label, className = '', ...props }: ChoiceProps) {
  return (
    <label className={`${styles.choice} ${className}`}>
      <input type="radio" {...props} />
      <span>{label}</span>
    </label>
  );
}
export function Switch({ label, className = '', ...props }: ChoiceProps) {
  return (
    <label className={`${styles.switch} ${className}`}>
      <input type="checkbox" role="switch" {...props} />
      <span>{label}</span>
    </label>
  );
}
export { DataTable } from './data-table';
export type { Column, DataTableProps } from './data-table';
