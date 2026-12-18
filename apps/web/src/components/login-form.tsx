'use client';
import Link from 'next/link';
import { useState } from 'react';
import { AuthLayout, BrandMark, SocialButtons } from './auth-layout';
import styles from './auth.module.css';
import { useLanguage } from './language-provider';

export function LoginForm() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [editable, setEditable] = useState({ email: false, password: false });
  const [submitted, setSubmitted] = useState(false);
  const emailError =
    submitted &&
    (!email.trim()
      ? t('Vui lòng nhập email.')
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ? t('Email không hợp lệ.')
        : '');
  const passwordError = submitted && !password ? t('Vui lòng nhập mật khẩu.') : '';
  return (
    <AuthLayout>
      <BrandMark />
      <h1 className={styles.title}>{t('Sign In')}</h1>
      <p className={styles.subtitle}>{t('Your Admin Dashboard')}</p>
      <SocialButtons mode="sign in" />
      <form
        className={styles.form}
        autoComplete="off"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(true);
        }}
      >
        <div className={styles.field}>
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            placeholder={t('Hãy nhập email')}
            autoComplete="off"
            readOnly={!editable.email}
            onFocus={() => setEditable((current) => ({ ...current, email: true }))}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!emailError}
            aria-describedby={emailError ? 'login-email-error' : undefined}
          />
          {emailError && (
            <p className={styles.error} id="login-email-error">
              {emailError}
            </p>
          )}
        </div>
        <div className={styles.field}>
          <label htmlFor="login-password">{t('Password')}</label>
          <input
            id="login-password"
            type="password"
            placeholder={t('Hãy nhập mật khẩu')}
            autoComplete="off"
            readOnly={!editable.password}
            onFocus={() => setEditable((current) => ({ ...current, password: true }))}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!passwordError}
            aria-describedby={passwordError ? 'login-password-error' : undefined}
          />
          {passwordError && (
            <p className={styles.error} id="login-password-error">
              {passwordError}
            </p>
          )}
        </div>
        <div className={styles.options}>
          <label className={styles.checkbox}>
            <input type="checkbox" /> {t('Remember this Device')}
          </label>
          <Link className={styles.mutedLink} href="/forgot-password">
            {t('Forgot Password ?')}
          </Link>
        </div>
        {submitted && !emailError && !passwordError && (
          <p className={styles.notice} role="status">
            {t('Chức năng đăng nhập chưa được kết nối với backend.')}
          </p>
        )}
        <button className={styles.submit} type="submit">
          {t('Sign in')}
        </button>
      </form>
      <p className={styles.footer}>
        {t('New to MCollection?')} <Link href="/register">{t('Create an account')}</Link>
      </p>
    </AuthLayout>
  );
}
