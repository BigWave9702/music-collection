'use client';
import { Input, Button } from './ui/controls';

import { useState, type InputHTMLAttributes } from 'react';
import { useLanguage } from './language-provider';
import styles from './auth.module.css';

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  fieldLabel: string;
  wrapperClassName?: string;
};

export function PasswordInput({
  fieldLabel,
  wrapperClassName = '',
  ...inputProps
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const { language } = useLanguage();
  const action = language === 'vi' ? (visible ? 'Ẩn' : 'Hiển thị') : visible ? 'Hide' : 'Show';
  return (
    <div className={`${styles.passwordWrapper} ${wrapperClassName}`}>
      <Input {...inputProps} type={visible ? 'text' : 'password'} />
      <Button
        type="button"
        className={styles.passwordToggle}
        disabled={inputProps.disabled}
        aria-label={`${action} ${fieldLabel}`}
        aria-controls={inputProps.id}
        aria-pressed={visible}
        onClick={() => setVisible((current) => !current)}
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
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          {!visible && <path d="M4 4l16 16" />}
        </svg>
      </Button>
    </div>
  );
}
