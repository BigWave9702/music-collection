import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Form = { displayName: string; email: string; password: string; confirm: string };
type Field = keyof Form | 'otp';
type Errors = Partial<Record<Field, string>>;
const base = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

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
function App() {
  const [form, setForm] = useState<Form>({ displayName: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [secret, setSecret] = useState('');
  const [otp, setOtp] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'error' | 'success'>('success');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const errors = validate(form);
  const otpError = !/^\d{6}$/.test(otp) ? 'Vui lòng nhập mã xác minh gồm 6 chữ số.' : undefined;
  const touch = (field: Field) => setTouched((current) => ({ ...current, [field]: true }));
  const change = (field: keyof Form, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));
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
        setMessage('Tài khoản đã được tạo thành công. Chức năng đăng nhập đang được phát triển.');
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
    placeholder: string,
    options: { type?: string; autoComplete: string; toggle?: boolean },
  ) {
    const error = touched[name] && errors[name];
    const shown = name === 'password' ? showPassword : showConfirm;
    return (
      <div className="field">
        <label htmlFor={name}>{label}</label>
        <div className="input-wrap">
          <input
            id={name}
            name={name}
            type={options.toggle ? (shown ? 'text' : 'password') : (options.type ?? 'text')}
            placeholder={placeholder}
            autoComplete={options.autoComplete}
            value={form[name]}
            onChange={(e) => change(name, e.target.value)}
            onBlur={() => touch(name)}
            aria-invalid={!!error}
            aria-describedby={error ? `${name}-error` : undefined}
          />
          {options.toggle && (
            <button
              className="visibility"
              type="button"
              onClick={() =>
                name === 'password' ? setShowPassword(!shown) : setShowConfirm(!shown)
              }
              aria-label={shown ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
                {!shown && <path d="M4 4l16 16" />}
              </svg>
            </button>
          )}
        </div>
        {error && (
          <p className="field-error" id={`${name}-error`}>
            {error}
          </p>
        )}
      </div>
    );
  }
  return (
    <main className="auth-layout">
      <section className="auth-card">
        <div className="card-content">
          <p className="brand">
            MUSIC COLLECTION <span>✳</span>
          </p>
          <header>
            <p className="eyebrow">{secret ? 'XÁC MINH EMAIL' : 'BẮT ĐẦU HÀNH TRÌNH'}</p>
            <h1>
              {done ? 'Hoàn tất đăng ký!' : secret ? 'Kiểm tra email của bạn' : 'Tạo tài khoản'}
            </h1>
            <p className="subtitle">
              {done ? (
                'Chào mừng bạn đến với Music Collection.'
              ) : secret ? (
                <>
                  Nhập mã 6 chữ số đã gửi tới <strong>{form.email}</strong>.
                </>
              ) : (
                'Đăng ký để bắt đầu bộ sưu tập âm nhạc của bạn.'
              )}
            </p>
          </header>
          {!done && (
            <form onSubmit={submit} noValidate>
              {!secret ? (
                <>
                  {field('displayName', 'Họ và tên', 'Nhập họ và tên', { autoComplete: 'name' })}
                  {field('email', 'Email', 'Nhập địa chỉ email', {
                    type: 'email',
                    autoComplete: 'email',
                  })}
                  {field('password', 'Mật khẩu', 'Nhập mật khẩu', {
                    autoComplete: 'new-password',
                    toggle: true,
                  })}
                  {field('confirm', 'Xác nhận mật khẩu', 'Nhập lại mật khẩu', {
                    autoComplete: 'new-password',
                    toggle: true,
                  })}
                </>
              ) : (
                <div className="field">
                  <label htmlFor="otp">Mã xác minh</label>
                  <input
                    id="otp"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Nhập mã gồm 6 chữ số"
                    autoComplete="one-time-code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    onBlur={() => touch('otp')}
                    aria-invalid={!!(touched.otp && otpError)}
                    aria-describedby={touched.otp && otpError ? 'otp-error' : undefined}
                  />
                  {touched.otp && otpError && (
                    <p className="field-error" id="otp-error">
                      {otpError}
                    </p>
                  )}
                  <p className="helper">Mã có hiệu lực trong 3 phút.</p>
                </div>
              )}
              {message && (
                <p className={`notice ${messageType}`} role="status">
                  {message}
                </p>
              )}
              <button className="primary" disabled={busy} type="submit">
                {busy ? 'Đang xử lý…' : secret ? 'Xác minh email' : 'Đăng ký'}{' '}
                <span aria-hidden="true">↗</span>
              </button>
              {secret && (
                <button
                  type="button"
                  className="resend"
                  disabled={busy || now < resendAt}
                  onClick={resend}
                >
                  Gửi lại mã {now < resendAt ? `(${Math.ceil((resendAt - now) / 1000)}s)` : ''}
                </button>
              )}
            </form>
          )}
          {done && (
            <p className="notice success" role="status">
              {message}
            </p>
          )}
          <p className="card-footer">Âm nhạc của bạn. Bộ sưu tập của bạn.</p>
        </div>
      </section>
      <aside className="artwork" aria-hidden="true">
        <div className="art-glow" />
        <div className="ribbon ribbon-one" />
        <div className="ribbon ribbon-two" />
        <div className="ribbon ribbon-three" />
        <div className="ribbon ribbon-four" />
        <div className="art-caption">
          <span>YOUR SOUND, YOUR STORY</span>
          <p>
            Mọi bản nhạc
            <br />
            đều có câu chuyện.
          </p>
        </div>
        <span className="art-index">01 / 03</span>
      </aside>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
