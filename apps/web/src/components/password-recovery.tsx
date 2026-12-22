'use client';
import { Input, Button } from './ui/controls';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AuthLayout, BrandMark } from './auth-layout';
import { useLanguage } from './language-provider';
import styles from './auth.module.css';
import { passwordPolicyError } from '../lib/password-policy';
import { PasswordInput } from './password-input';

export function PasswordRecovery({ reset = false }: { reset?: boolean }) {
  const router = useRouter();
  const { language, t } = useLanguage();
  const vi = language === 'vi';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [token, setToken] = useState('');
  const tokenRead = useRef(false);
  const [tokenLoaded, setTokenLoaded] = useState(!reset);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState('');
  useEffect(() => {
    if (!reset || tokenRead.current) return;
    tokenRead.current = true;
    const value = new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '';
    setToken(/^[a-f0-9]{64}$/.test(value) ? value : '');
    setTokenLoaded(true);
    if (window.location.hash)
      window.history.replaceState(
        window.history.state,
        '',
        `${window.location.pathname}${window.location.search}`,
      );
  }, [reset]);
  const emailError = submitted && !reset && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const passwordError = submitted && reset ? passwordPolicyError(password) : undefined;
  const confirmError = submitted && reset && (!confirm || confirm !== password);
  return (
    <AuthLayout>
      <BrandMark />
      <h1 className={styles.title}>
        {reset
          ? vi
            ? 'Đặt lại mật khẩu'
            : 'Reset password'
          : vi
            ? 'Quên mật khẩu'
            : 'Forgot password'}
      </h1>
      <p className={styles.subtitle}>
        {reset
          ? vi
            ? 'Nhập mật khẩu mới của bạn.'
            : 'Enter your new password.'
          : vi
            ? 'Nhập email để nhận hướng dẫn khôi phục.'
            : 'Enter your email to receive recovery instructions.'}
      </p>
      <form
        className={styles.form}
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          setSubmitted(true);
          setServerError('');
          if (
            busy ||
            success ||
            (!reset && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) ||
            (reset && (!token || passwordPolicyError(password) || !confirm || confirm !== password))
          )
            return;
          setBusy(true);
          try {
            const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
            const response = await fetch(
              `${base}/auth/${reset ? 'reset-password' : 'forgot-password'}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reset ? { token, password } : { email: email.trim() }),
              },
            );
            if (!response.ok) {
              if (response.status === 429) throw new Error('rate');
              if (reset && response.status === 400) throw new Error('invalid');
              throw new Error('server');
            }
            if (reset) {
              router.replace('/login?passwordReset=success');
              return;
            }
            setSuccess(true);
            setSubmitted(false);
            setPassword('');
            setConfirm('');
            setToken('');
          } catch (error) {
            setServerError(error instanceof Error ? error.message : 'server');
          } finally {
            setBusy(false);
          }
        }}
      >
        {reset ? (
          <>
            <div className={styles.field}>
              <label htmlFor="reset-password">{vi ? 'Mật khẩu mới' : 'New password'}</label>
              <PasswordInput
                id="reset-password"
                fieldLabel={vi ? 'mật khẩu mới' : 'new password'}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={!!passwordError}
                aria-describedby={passwordError ? 'reset-password-error' : undefined}
              />
              {passwordError && (
                <p id="reset-password-error" className={styles.error}>
                  {t(passwordError)}
                </p>
              )}
            </div>
            <div className={styles.field}>
              <label htmlFor="reset-confirm">{vi ? 'Xác nhận mật khẩu' : 'Confirm password'}</label>
              <PasswordInput
                id="reset-confirm"
                fieldLabel={vi ? 'xác nhận mật khẩu' : 'password confirmation'}
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                aria-invalid={confirmError}
                aria-describedby={confirmError ? 'reset-confirm-error' : undefined}
              />
              {confirmError && (
                <p id="reset-confirm-error" className={styles.error}>
                  {vi ? 'Mật khẩu xác nhận không trùng khớp.' : 'Passwords do not match.'}
                </p>
              )}
            </div>
          </>
        ) : (
          <div className={styles.field}>
            <label htmlFor="recovery-email">Email</label>
            <Input
              id="recovery-email"
              type="email"
              autoComplete="email"
              placeholder={vi ? 'Hãy nhập email' : 'Enter your email'}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={emailError}
              aria-describedby={emailError ? 'recovery-email-error' : undefined}
            />
            {emailError && (
              <p id="recovery-email-error" className={styles.error}>
                {vi ? 'Vui lòng nhập địa chỉ email hợp lệ.' : 'Please enter a valid email address.'}
              </p>
            )}
          </div>
        )}
        {reset && tokenLoaded && !token && !success && (
          <p className={styles.error} role="alert">
            {vi ? 'Liên kết không hợp lệ. ' : 'This link is invalid. '}
            <Link href="/forgot-password">
              {vi ? 'Yêu cầu liên kết mới.' : 'Request a new link.'}
            </Link>
          </p>
        )}
        {serverError && (
          <p className={styles.error} role="alert">
            {serverError === 'invalid'
              ? vi
                ? 'Liên kết không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu liên kết mới.'
                : 'The link is invalid or expired. Please request a new one.'
              : serverError === 'rate'
                ? vi
                  ? 'Quá nhiều yêu cầu. Vui lòng thử lại sau.'
                  : 'Too many requests. Please try again later.'
                : vi
                  ? 'Không thể kết nối hoặc xử lý yêu cầu. Vui lòng thử lại.'
                  : 'Unable to complete the request. Please try again.'}
          </p>
        )}
        {serverError === 'invalid' && (
          <p className={styles.footer}>
            <Link href="/forgot-password">
              {vi ? 'Yêu cầu liên kết mới' : 'Request a new link'}
            </Link>
          </p>
        )}
        {success && (
          <p className={styles.notice} role="status">
            {reset
              ? vi
                ? 'Đã đặt lại mật khẩu. Bạn có thể đăng nhập bằng mật khẩu mới.'
                : 'Your password has been reset. You can now sign in.'
              : vi
                ? 'Nếu email đủ điều kiện, hướng dẫn đặt lại mật khẩu sẽ được gửi đến hộp thư của bạn.'
                : 'If the email is eligible, recovery instructions will be sent to your inbox.'}
          </p>
        )}
        <Button
          type="submit"
          className={styles.submit}
          aria-busy={busy}
          disabled={busy || success || (reset && (!tokenLoaded || !token))}
        >
          {busy
            ? vi
              ? 'Đang xử lý…'
              : 'Please wait…'
            : reset
              ? vi
                ? 'Đặt lại mật khẩu'
                : 'Reset password'
              : vi
                ? 'Gửi yêu cầu'
                : 'Send request'}
        </Button>
      </form>
      <p className={styles.footer}>
        <Link href="/login">{vi ? 'Quay lại đăng nhập' : 'Back to sign in'}</Link>
      </p>
    </AuthLayout>
  );
}
