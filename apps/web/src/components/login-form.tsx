'use client';
import { Input, Button } from './ui/controls';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthLayout, BrandMark, SocialButtons } from './auth-layout';
import styles from './auth.module.css';
import { useLanguage } from './language-provider';
import { PasswordInput } from './password-input';

export function LoginForm() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [editable, setEditable] = useState({ email: false, password: false });
  const [submitted, setSubmitted] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);
  const [googleError, setGoogleError] = useState(false);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('google') === 'error') {
      setGoogleError(true);
      url.searchParams.delete('google');
    }
    if (url.searchParams.get('passwordReset') === 'success') {
      setResetSuccess(true);
      url.searchParams.delete('passwordReset');
    }
    window.history.replaceState(
      window.history.state,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, []);
  const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
  const emailError =
    submitted &&
    (!email.trim()
      ? t('Vui lòng nhập email.')
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ? t('Email không hợp lệ.')
        : '');
  const passwordError = submitted && !password ? t('Vui lòng nhập mật khẩu.') : '';
  return (
    <AuthLayout showThemeToggle={false}>
      <BrandMark />
      <h1 className={styles.title}>{t('Log in')}</h1>
      <p className={styles.subtitle}>{t('Your Admin Dashboard')}</p>
      <SocialButtons mode="sign in" />
      <form
        className={styles.form}
        autoComplete="off"
        noValidate
        inert={busy}
        onSubmit={async (e) => {
          e.preventDefault();
          setSubmitted(true);
          setServerError('');
          if (
            !email.trim() ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            !password ||
            busy
          )
            return;
          setBusy(true);
          try {
            const response = await fetch(`${base}/auth/login`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({ email: email.trim(), password, rememberMe }),
            });
            if (!response.ok) {
              setServerError(
                response.status === 429
                  ? 'Quá nhiều yêu cầu. Vui lòng thử lại sau.'
                  : response.status === 401
                    ? 'Email hoặc mật khẩu không đúng, hoặc tài khoản không khả dụng.'
                    : 'Không thể đăng nhập. Vui lòng thử lại sau.',
              );
              setBusy(false);
              return;
            }
            const data: { user: { roles: string[] } } = await response.json();
            router.replace(
              data.user.roles.some((role) => role.toLowerCase() === 'admin')
                ? '/admin/dashboard'
                : '/user/sessions',
            );
            router.refresh();
          } catch {
            setServerError('Không thể kết nối máy chủ. Vui lòng kiểm tra API đang chạy.');
            setBusy(false);
          }
        }}
      >
        <div className={styles.field}>
          <label htmlFor="login-email">Email</label>
          <Input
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
          <PasswordInput
            id="login-password"
            fieldLabel={t('Password')}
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
            <Input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
            />{' '}
            {t('Remember this Device')}
          </label>
          <Link className={styles.mutedLink} href="/forgot-password">
            {t('Forgot Password ?')}
          </Link>
        </div>
        {resetSuccess && (
          <p className={styles.notice} role="status">
            {language === 'vi'
              ? 'Đã đặt lại mật khẩu. Bạn có thể đăng nhập bằng mật khẩu mới.'
              : 'Your password has been reset. You can now sign in.'}
          </p>
        )}
        {googleError && (
          <p className={styles.error} role="alert">
            {language === 'vi'
              ? 'Không thể đăng nhập bằng Google. Vui lòng thử lại hoặc đăng nhập bằng mật khẩu.'
              : 'Google sign-in failed. Please try again or use your password.'}
          </p>
        )}
        {serverError && (
          <p className={styles.error} role="alert">
            {t(serverError)}
          </p>
        )}
        <Button className={styles.submit} type="submit" disabled={busy} aria-busy={busy}>
          {t(busy ? 'Đang xử lý…' : 'Log in')}
        </Button>
      </form>
      <p className={styles.footer}>
        {t('New to MCollection?')} <Link href="/register">{t('Create an account')}</Link>
      </p>
      {busy && (
        <div className={styles.loadingOverlay} role="status" aria-live="polite">
          <div className={styles.loadingCard}>
            <span className={styles.loadingSpinner} aria-hidden="true" />
            <span>{language === 'vi' ? 'Đang đăng nhập…' : 'Signing in…'}</span>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
