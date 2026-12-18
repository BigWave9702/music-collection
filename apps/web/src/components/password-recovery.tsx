'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AuthLayout, BrandMark } from './auth-layout';
import { useLanguage } from './language-provider';
import styles from './auth.module.css';

export function PasswordRecovery({ reset = false }: { reset?: boolean }) {
  const { language } = useLanguage();
  const vi = language === 'vi';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const emailError = submitted && !reset && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const passwordError = submitted && reset && (password.length < 8 || password.length > 128);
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
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        {reset ? (
          <>
            <div className={styles.field}>
              <label htmlFor="reset-password">{vi ? 'Mật khẩu mới' : 'New password'}</label>
              <input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={passwordError}
                aria-describedby={passwordError ? 'reset-password-error' : undefined}
              />
              {passwordError && (
                <p id="reset-password-error" className={styles.error}>
                  {vi
                    ? 'Mật khẩu phải có từ 8 đến 128 ký tự.'
                    : 'Password must be between 8 and 128 characters.'}
                </p>
              )}
            </div>
            <div className={styles.field}>
              <label htmlFor="reset-confirm">{vi ? 'Xác nhận mật khẩu' : 'Confirm password'}</label>
              <input
                id="reset-confirm"
                type="password"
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
            <input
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
        {submitted && !emailError && !passwordError && !confirmError && (
          <p className={styles.notice} role="status">
            {vi
              ? 'Chức năng khôi phục mật khẩu chưa được kết nối với backend.'
              : 'Password recovery is not connected to the backend yet.'}
          </p>
        )}
        <button type="submit" className={styles.submit}>
          {reset
            ? vi
              ? 'Đặt lại mật khẩu'
              : 'Reset password'
            : vi
              ? 'Gửi yêu cầu'
              : 'Send request'}
        </button>
      </form>
      <p className={styles.footer}>
        <Link href="/login">{vi ? 'Quay lại đăng nhập' : 'Back to sign in'}</Link>
      </p>
    </AuthLayout>
  );
}
