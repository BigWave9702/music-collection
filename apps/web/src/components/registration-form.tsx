'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AuthLayout, BrandMark, SocialButtons } from './auth-layout';
import styles from './auth.module.css';
import { useLanguage } from './language-provider';

type Form = { displayName: string; email: string; password: string; confirm: string };
type Field = keyof Form | 'otp';
type Errors = Partial<Record<Field, string>>;
const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
async function post(path: string, body: object) {
  const response = await fetch(`${base}/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok)
    throw new Error(
      response.status === 409
        ? 'Email đã được sử dụng hoặc số lần yêu cầu quá giới hạn.'
        : response.status === 503
          ? 'Không gửi được email. Vui lòng thử lại sau.'
          : 'Thông tin không hợp lệ, mã hết hạn hoặc quá số lần thử.',
    );
  return response.json();
}
function validate(form: Form): Errors {
  const errors: Errors = {};
  if (!form.displayName.trim()) errors.displayName = 'Vui lòng nhập họ và tên.';
  else if (form.displayName.trim().length > 100)
    errors.displayName = 'Họ và tên không được vượt quá 100 ký tự.';
  if (!form.email.trim()) errors.email = 'Vui lòng nhập email.';
  else if (form.email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
    errors.email = 'Vui lòng nhập địa chỉ email hợp lệ.';
  if (!form.password) errors.password = 'Vui lòng nhập mật khẩu.';
  else if (form.password.length < 8 || form.password.length > 128)
    errors.password = 'Mật khẩu phải có từ 8 đến 128 ký tự.';
  if (!form.confirm) errors.confirm = 'Vui lòng xác nhận mật khẩu.';
  else if (form.confirm !== form.password) errors.confirm = 'Mật khẩu xác nhận không trùng khớp.';
  return errors;
}
export default function RegistrationForm() {
  const { t, language } = useLanguage();
  const [form, setForm] = useState<Form>({ displayName: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [secret, setSecret] = useState('');
  const [otp, setOtp] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'error' | 'success'>('success');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const errors = validate(form);
  const otpError = !/^\d{6}$/.test(otp) ? 'Vui lòng nhập mã xác minh gồm 6 chữ số.' : undefined;
  const touch = (field: Field) => setTouched((current) => ({ ...current, [field]: true }));
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage('');
    if (!secret) {
      setTouched({ displayName: true, email: true, password: true, confirm: true });
      if (Object.keys(errors).length) return;
    } else {
      touch('otp');
      if (otpError) return;
    }
    setBusy(true);
    try {
      if (!secret) {
        const result = await post('register', {
          displayName: form.displayName.trim(),
          email: form.email.trim(),
          password: form.password,
        });
        setSecret(result.registrationSecret);
        setResendAt(result.resendAvailableAt);
        setForm((current) => ({ ...current, password: '', confirm: '' }));
        setTouched({});
        setMessageType('success');
        setMessage('Mã xác minh đã được gửi. Mã có hiệu lực 3 phút.');
      } else {
        await post('email-verification', { registrationSecret: secret, code: otp });
        setDone(true);
        setSecret('');
        setMessageType('success');
        setMessage('Tài khoản đã được tạo thành công.');
      }
    } catch (error) {
      setMessageType('error');
      setMessage(error instanceof Error ? error.message : 'Đã xảy ra lỗi.');
    } finally {
      setBusy(false);
    }
  }
  async function resend() {
    setBusy(true);
    setMessage('');
    try {
      const result = await post('email-verification/resend', { registrationSecret: secret });
      setResendAt(result.resendAvailableAt);
      setOtp('');
      setTouched({});
      setMessageType('success');
      setMessage('Đã gửi mã mới đến email của bạn.');
    } catch (error) {
      setMessageType('error');
      setMessage(error instanceof Error ? error.message : 'Không gửi được mã.');
    } finally {
      setBusy(false);
    }
  }
  function field(
    name: keyof Form,
    label: string,
    type: string,
    autoComplete: string,
    placeholder: string,
  ) {
    const error = touched[name] && errors[name];
    return (
      <div className={styles.field}>
        <label htmlFor={name}>{t(label)}</label>
        <input
          id={name}
          name={name}
          type={type}
          placeholder={t(placeholder)}
          autoComplete={autoComplete}
          value={form[name]}
          onChange={(e) => setForm((current) => ({ ...current, [name]: e.target.value }))}
          onBlur={() => touch(name)}
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
        />
        {error && (
          <p className={styles.error} id={`${name}-error`}>
            {t(error)}
          </p>
        )}
      </div>
    );
  }
  return (
    <AuthLayout>
      <BrandMark />
      <h1 className={styles.title}>
        {t(done ? 'Sign Up Complete' : secret ? 'Verify Email' : 'Sign Up')}
      </h1>
      <p className={styles.subtitle}>
        {secret ? (
          <>
            {language === 'vi' ? 'Nhập mã 6 chữ số đã gửi tới' : 'Enter the 6-digit code sent to'}{' '}
            <strong>{form.email}</strong>.
          </>
        ) : (
          t('Your Admin Dashboard')
        )}
      </p>
      {!secret && !done && <SocialButtons mode="sign up" />}
      {!done && (
        <form className={styles.form} autoComplete="off" onSubmit={submit} noValidate>
          {!secret ? (
            <>
              {field('displayName', 'Name', 'text', 'off', 'Hãy nhập họ và tên')}
              {field('email', 'Email Address', 'email', 'off', 'Hãy nhập email')}
              {field('password', 'Password', 'password', 'new-password', 'Hãy nhập mật khẩu')}
              {field(
                'confirm',
                'Confirm Password',
                'password',
                'new-password',
                'Hãy nhập lại mật khẩu',
              )}
            </>
          ) : (
            <div className={styles.field}>
              <label htmlFor="otp">{t('Verification Code')}</label>
              <input
                id="otp"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                onBlur={() => touch('otp')}
                aria-invalid={!!(touched.otp && otpError)}
                aria-describedby={touched.otp && otpError ? 'otp-error' : undefined}
              />
              {touched.otp && otpError && (
                <p className={styles.error} id="otp-error">
                  {t(otpError)}
                </p>
              )}
            </div>
          )}
          {message && (
            <p className={messageType === 'error' ? styles.error : styles.notice} role="status">
              {t(message)}
            </p>
          )}
          <button className={styles.submit} disabled={busy} type="submit">
            {t(busy ? 'Đang xử lý…' : secret ? 'Verify email' : 'Sign Up')}
          </button>
          {secret && (
            <button
              type="button"
              className={styles.resend}
              disabled={busy || now < resendAt}
              onClick={resend}
            >
              {t('Gửi lại mã')} {now < resendAt ? `(${Math.ceil((resendAt - now) / 1000)}s)` : ''}
            </button>
          )}
        </form>
      )}
      {done && (
        <p className={styles.notice} role="status">
          {t(message)}
        </p>
      )}
      {!secret && (
        <p className={styles.footer}>
          {t('Already have an Account?')} <Link href="/login">{t('Sign in')}</Link>
        </p>
      )}
    </AuthLayout>
  );
}
