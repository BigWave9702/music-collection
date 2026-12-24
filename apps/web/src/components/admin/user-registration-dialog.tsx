'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../language-provider';
import { OtpInput } from '../otp-input';
import { PasswordInput } from '../password-input';
import { Button, Input } from '../ui/controls';
import { passwordPolicyError } from '../../lib/password-policy';
import styles from './user-registration-dialog.module.css';

type Form = { displayName: string; email: string; password: string; confirm: string };
type Errors = Partial<Record<keyof Form | 'otp', string>>;
const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

export function UserRegistrationDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const { language, t } = useLanguage();
  const vi = language === 'vi';
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<Form>({ displayName: '', email: '', password: '', confirm: '' });
  const [secret, setSecret] = useState('');
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''));
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => {
      if (element?.open) element.close();
    };
  }, []);
  useEffect(() => {
    if (!secret) return;
    dialog.current?.querySelector<HTMLInputElement>('input[autocomplete="one-time-code"]')?.focus();
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [secret]);

  async function post(path: string, body: object) {
    let response: Response;
    try {
      response = await fetch(`${api}/users/registrations${path}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      throw new Error(
        vi
          ? 'Không thể kết nối máy chủ. Vui lòng thử lại.'
          : 'Unable to connect to the server. Please try again.',
      );
    }
    if (response.status === 401) {
      router.replace('/login');
      throw new Error(vi ? 'Phiên đăng nhập đã hết hạn.' : 'Your session has expired.');
    }
    if (response.status === 403)
      throw new Error(
        vi
          ? 'Bạn không có quyền thực hiện thao tác này.'
          : 'You do not have permission to perform this action.',
      );
    if (response.status === 409)
      throw new Error(
        vi
          ? 'Email đã được sử dụng hoặc số lần yêu cầu quá giới hạn.'
          : 'The email is already in use or the request limit was reached.',
      );
    if (response.status === 429)
      throw new Error(
        vi
          ? 'Quá nhiều yêu cầu. Vui lòng thử lại sau.'
          : 'Too many requests. Please try again later.',
      );
    if (response.status >= 500)
      throw new Error(
        vi
          ? 'Không thể gửi hoặc xác minh mã. Vui lòng thử lại sau.'
          : 'Unable to send or verify the code. Please try again later.',
      );
    if (!response.ok)
      throw new Error(
        path
          ? vi
            ? 'Mã không hợp lệ, đã hết hạn hoặc vượt quá số lần thử.'
            : 'The code is invalid, expired, or the attempt limit was reached.'
          : vi
            ? 'Thông tin đăng ký không hợp lệ.'
            : 'The registration information is invalid.',
      );
    return response.json();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const next: Errors = {};
    if (!secret) {
      if (!form.displayName.trim() || form.displayName.trim().length > 100)
        next.displayName = vi
          ? 'Vui lòng nhập họ và tên, tối đa 100 ký tự.'
          : 'Enter a name of up to 100 characters.';
      if (
        !form.email.trim() ||
        form.email.trim().length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
      )
        next.email = vi ? 'Vui lòng nhập địa chỉ email hợp lệ.' : 'Enter a valid email address.';
      const passwordError = passwordPolicyError(form.password);
      if (passwordError) next.password = t(passwordError);
      if (!form.confirm)
        next.confirm = vi ? 'Vui lòng xác nhận mật khẩu.' : 'Confirm the password.';
      else if (form.confirm !== form.password)
        next.confirm = vi ? 'Mật khẩu xác nhận không trùng khớp.' : 'Passwords do not match.';
    } else if (!/^\d{6}$/.test(digits.join('')))
      next.otp = vi
        ? 'Vui lòng nhập mã xác minh gồm 6 chữ số.'
        : 'Enter the 6-digit verification code.';
    setErrors(next);
    setMessage('');
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      if (!secret) {
        const result: { registrationSecret: string; resendAvailableAt: number } = await post('', {
          displayName: form.displayName.trim(),
          email: form.email.trim(),
          password: form.password,
        });
        setSecret(result.registrationSecret);
        setResendAt(result.resendAvailableAt);
        setNow(Date.now());
        setForm((current) => ({ ...current, password: '', confirm: '' }));
      } else {
        await post('/verify', { registrationSecret: secret, code: digits.join('') });
        onCreated();
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : vi
            ? 'Không thể kết nối máy chủ.'
            : 'Unable to connect to the server.',
      );
    } finally {
      setBusy(false);
    }
  }
  async function resend() {
    if (busy || Date.now() < resendAt) return;
    setBusy(true);
    setMessage('');
    try {
      const result: { resendAvailableAt: number } = await post('/resend', {
        registrationSecret: secret,
      });
      setResendAt(result.resendAvailableAt);
      setNow(Date.now());
      setDigits(Array(6).fill(''));
      setErrors({});
      setMessage(vi ? 'Đã gửi mã mới đến email.' : 'A new code was sent to the email address.');
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : vi
            ? 'Không thể gửi lại mã.'
            : 'Unable to resend the code.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="add-user-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className={styles.header}>
        <h2 id="add-user-title">
          {secret
            ? vi
              ? 'Xác minh email'
              : 'Verify email'
            : vi
              ? 'Thêm tài khoản'
              : 'Add account'}
        </h2>
        <Button
          type="button"
          className={styles.close}
          aria-label={vi ? 'Đóng' : 'Close'}
          disabled={busy}
          onClick={onClose}
        >
          ×
        </Button>
      </div>
      <p className={styles.description}>
        {secret ? (
          <>
            {vi ? 'Nhập mã 6 chữ số đã gửi tới' : 'Enter the 6-digit code sent to'}{' '}
            <strong>{form.email.trim()}</strong>.{' '}
            {vi
              ? 'Người nhận cần cung cấp mã; mã có hiệu lực 3 phút và được nhập sai tối đa 3 lần.'
              : 'The recipient must provide the code. It expires in 3 minutes and allows up to 3 incorrect attempts.'}
          </>
        ) : vi ? (
          'Tài khoản được tạo sau khi xác minh email và có vai trò người dùng.'
        ) : (
          'The account is created after email verification with the user role.'
        )}
      </p>
      <form className={styles.form} onSubmit={(event) => void submit(event)} noValidate>
        {!secret ? (
          <>
            <label htmlFor="new-user-name">
              {vi ? 'Họ và tên' : 'Full name'}
              <Input
                id="new-user-name"
                autoFocus
                autoComplete="off"
                maxLength={100}
                value={form.displayName}
                disabled={busy}
                onChange={(event) =>
                  setForm((current) => ({ ...current, displayName: event.target.value }))
                }
                aria-invalid={!!errors.displayName}
                aria-describedby={errors.displayName ? 'new-user-name-error' : undefined}
              />
            </label>
            {errors.displayName && (
              <p className={styles.error} id="new-user-name-error">
                {errors.displayName}
              </p>
            )}
            <label htmlFor="new-user-email">
              Email
              <Input
                id="new-user-email"
                type="email"
                autoComplete="off"
                maxLength={254}
                value={form.email}
                disabled={busy}
                onChange={(event) =>
                  setForm((current) => ({ ...current, email: event.target.value }))
                }
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'new-user-email-error' : undefined}
              />
            </label>
            {errors.email && (
              <p className={styles.error} id="new-user-email-error">
                {errors.email}
              </p>
            )}
            <label htmlFor="new-user-password">{vi ? 'Mật khẩu' : 'Password'}</label>
            <PasswordInput
              id="new-user-password"
              fieldLabel={vi ? 'Mật khẩu' : 'Password'}
              autoComplete="new-password"
              maxLength={15}
              value={form.password}
              disabled={busy}
              onChange={(event) =>
                setForm((current) => ({ ...current, password: event.target.value }))
              }
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'new-user-password-error' : undefined}
            />
            {errors.password && (
              <p className={styles.error} id="new-user-password-error">
                {errors.password}
              </p>
            )}
            <label htmlFor="new-user-confirm">
              {vi ? 'Xác nhận mật khẩu' : 'Confirm password'}
            </label>
            <PasswordInput
              id="new-user-confirm"
              fieldLabel={vi ? 'Xác nhận mật khẩu' : 'Confirm password'}
              autoComplete="new-password"
              maxLength={15}
              value={form.confirm}
              disabled={busy}
              onChange={(event) =>
                setForm((current) => ({ ...current, confirm: event.target.value }))
              }
              aria-invalid={!!errors.confirm}
              aria-describedby={errors.confirm ? 'new-user-confirm-error' : undefined}
            />
            {errors.confirm && (
              <p className={styles.error} id="new-user-confirm-error">
                {errors.confirm}
              </p>
            )}
          </>
        ) : (
          <div className={styles.otp}>
            <span id="otp-label">{vi ? 'Mã xác minh' : 'Verification code'}</span>
            <OtpInput
              value={digits}
              onChange={setDigits}
              onBlur={() => {}}
              language={language}
              invalid={!!errors.otp}
            />
            {errors.otp && (
              <p className={styles.error} id="otp-error">
                {errors.otp}
              </p>
            )}
          </div>
        )}
        {message && (
          <p className={styles.message} role="status">
            {message}
          </p>
        )}
        <div className={styles.actions}>
          <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
            {vi ? 'Hủy' : 'Cancel'}
          </Button>
          <Button type="submit" variant="primary" disabled={busy} aria-busy={busy}>
            {busy
              ? vi
                ? 'Đang xử lý...'
                : 'Processing...'
              : secret
                ? vi
                  ? 'Xác minh và tạo'
                  : 'Verify and create'
                : vi
                  ? 'Gửi mã xác minh'
                  : 'Send verification code'}
          </Button>
        </div>
        {secret && (
          <Button
            type="button"
            variant="ghost"
            className={styles.resend}
            disabled={busy || now < resendAt}
            onClick={() => void resend()}
          >
            {vi ? 'Gửi lại mã' : 'Resend code'}{' '}
            {now < resendAt ? `(${Math.ceil((resendAt - now) / 1000)}s)` : ''}
          </Button>
        )}
      </form>
    </dialog>
  );
}
