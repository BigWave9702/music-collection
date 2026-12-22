'use client';
import { Button } from '../ui/controls';
import { PasswordInput } from '../password-input';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../language-provider';
import styles from './change-password.module.css';

const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
const validPassword = (value: string) =>
  /^\S{8,15}$/u.test(value) &&
  /[a-z]/.test(value) &&
  /[A-Z]/.test(value) &&
  /[0-9]/.test(value) &&
  /[\p{P}\p{S}]/u.test(value);

export function ChangePassword() {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const router = useRouter();
  const [values, setValues] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setSuccess(false);
    if (!values.currentPassword) {
      setError('current');
      return;
    }
    if (!validPassword(values.newPassword)) {
      setError('policy');
      return;
    }
    if (values.currentPassword === values.newPassword) {
      setError('same');
      return;
    }
    if (!values.confirm) {
      setError('confirmRequired');
      return;
    }
    if (values.confirm !== values.newPassword) {
      setError('confirm');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`${base}/auth/change-password`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        }),
      });
      if (response.status === 401) {
        router.replace('/login');
        return;
      }
      if (response.status === 409) {
        setError('unavailable');
        return;
      }
      if (response.status === 400) {
        setError('incorrect');
        return;
      }
      if (response.status === 429) {
        setError('rate');
        return;
      }
      if (!response.ok) throw new Error();
      setValues({ currentPassword: '', newPassword: '', confirm: '' });
      setSuccess(true);
    } catch {
      setError('network');
    } finally {
      setBusy(false);
    }
  }
  const messages: Record<string, string> = {
    current: vi ? 'Vui lòng nhập mật khẩu hiện tại.' : 'Enter your current password.',
    policy: vi
      ? 'Mật khẩu mới cần 8–15 ký tự, gồm chữ hoa, chữ thường, số, ký tự đặc biệt và không có khoảng trắng.'
      : 'Use 8–15 characters, including uppercase, lowercase, a number and a special character, without spaces.',
    same: vi
      ? 'Mật khẩu mới phải khác mật khẩu hiện tại.'
      : 'The new password must differ from the current password.',
    confirm: vi ? 'Mật khẩu xác nhận không khớp.' : 'Passwords do not match.',
    confirmRequired: vi ? 'Vui lòng xác nhận mật khẩu mới.' : 'Confirm your new password.',
    incorrect: vi
      ? 'Mật khẩu hiện tại không đúng hoặc dữ liệu không hợp lệ.'
      : 'The current password is incorrect or the input is invalid.',
    unavailable: vi
      ? 'Không thể đổi mật khẩu. Tài khoản có thể chưa thiết lập mật khẩu hoặc đã thay đổi ở phiên khác. Vui lòng tải lại và thử lại.'
      : 'Unable to change the password. It may not be set, or it may have changed elsewhere. Reload and try again.',
    rate: vi ? 'Quá nhiều yêu cầu. Vui lòng thử lại sau.' : 'Too many requests. Try again later.',
    network: vi
      ? 'Không thể đổi mật khẩu. Vui lòng thử lại.'
      : 'Could not change password. Please try again.',
  };
  const fields = [
    {
      id: 'currentPassword' as const,
      label: vi ? 'Mật khẩu hiện tại' : 'Current password',
      autocomplete: 'current-password',
    },
    {
      id: 'newPassword' as const,
      label: vi ? 'Mật khẩu mới' : 'New password',
      autocomplete: 'new-password',
    },
    {
      id: 'confirm' as const,
      label: vi ? 'Xác nhận mật khẩu mới' : 'Confirm new password',
      autocomplete: 'new-password',
    },
  ];
  const errorField =
    error === 'current' || error === 'incorrect'
      ? 'currentPassword'
      : error === 'policy' || error === 'same'
        ? 'newPassword'
        : error === 'confirm' || error === 'confirmRequired'
          ? 'confirm'
          : null;
  return (
    <div className={styles.page}>
      <section className={styles.card}>
        <h1>{vi ? 'Bảo mật tài khoản' : 'Account security'}</h1>
        <p>
          {vi
            ? 'Đổi mật khẩu để bảo vệ tài khoản của bạn.'
            : 'Change your password to protect your account.'}
        </p>
        <form onSubmit={submit} noValidate>
          {fields.map((field) => (
            <label key={field.id} className={styles.field}>
              {field.label}
              <PasswordInput
                fieldLabel={field.label}
                wrapperClassName={styles.inputWrap}
                value={values[field.id]}
                autoComplete={field.autocomplete}
                maxLength={field.id === 'currentPassword' ? 128 : 15}
                disabled={busy}
                aria-invalid={errorField === field.id}
                aria-describedby={errorField === field.id ? `${field.id}-error` : undefined}
                onChange={(event) => {
                  setValues({ ...values, [field.id]: event.target.value });
                  setError('');
                  setSuccess(false);
                }}
              />
              {errorField === field.id && (
                <span id={`${field.id}-error`} className={styles.fieldError} role="alert">
                  {messages[error]}
                </span>
              )}
            </label>
          ))}
          <p className={styles.hint}>
            {vi
              ? 'Mật khẩu mới gồm 8–15 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt; không có khoảng trắng.'
              : 'Use 8–15 characters with uppercase, lowercase, a number and a special character; no spaces.'}
          </p>
          <p className={styles.hint}>
            {vi
              ? 'Sau khi đổi, các phiên đăng nhập khác sẽ bị đăng xuất.'
              : 'Your other sessions will be signed out after changing your password.'}
          </p>
          {error && !errorField && (
            <p className={styles.error} role="alert">
              {messages[error]}
            </p>
          )}
          {success && (
            <p className={styles.success} role="status">
              {vi ? 'Đã đổi mật khẩu thành công.' : 'Password changed successfully.'}
            </p>
          )}
          <Button className={styles.submit} type="submit" disabled={busy}>
            {busy ? (vi ? 'Đang lưu…' : 'Saving…') : vi ? 'Đổi mật khẩu' : 'Change password'}
          </Button>
        </form>
      </section>
    </div>
  );
}
