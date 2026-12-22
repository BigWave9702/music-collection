'use client';

import { useRef } from 'react';
import styles from './auth.module.css';

type OtpInputProps = {
  value: string[];
  onChange: (value: string[]) => void;
  onBlur: () => void;
  language: string;
  invalid: boolean;
};

export function OtpInput({ value, onChange, onBlur, language, invalid }: OtpInputProps) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  function enterDigits(index: number, text: string) {
    const digits = text.replace(/\D/g, '');
    if (!digits) return;
    const start = digits.length >= value.length ? 0 : index;
    const next = [...value];
    for (let offset = 0; offset < digits.length && start + offset < next.length; offset++) {
      next[start + offset] = digits[offset];
    }
    onChange(next);
    inputs.current[Math.min(start + digits.length, value.length - 1)]?.focus();
  }

  return (
    <div
      className={styles.otpGrid}
      role="group"
      aria-labelledby="otp-label"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onBlur();
      }}
    >
      {value.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputs.current[index] = element;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={
            language === 'vi'
              ? `Chữ số ${index + 1} của mã xác minh`
              : `Verification code digit ${index + 1}`
          }
          aria-invalid={invalid}
          aria-describedby={invalid ? 'otp-error' : undefined}
          value={digit}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => {
            if (!event.target.value) {
              const next = [...value];
              next[index] = '';
              onChange(next);
            } else {
              enterDigits(index, event.target.value);
            }
          }}
          onPaste={(event) => {
            event.preventDefault();
            enterDigits(index, event.clipboardData.getData('text'));
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft' && index > 0) {
              event.preventDefault();
              inputs.current[index - 1]?.focus();
            } else if (event.key === 'ArrowRight' && index < value.length - 1) {
              event.preventDefault();
              inputs.current[index + 1]?.focus();
            } else if (event.key === 'Backspace' && !digit && index > 0) {
              event.preventDefault();
              const next = [...value];
              next[index - 1] = '';
              onChange(next);
              inputs.current[index - 1]?.focus();
            }
          }}
        />
      ))}
    </div>
  );
}
