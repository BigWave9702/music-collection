'use client';

import { useLanguage } from '../language-provider';
import styles from './contact-section.module.css';
import { ThemeWave } from './theme-wave';

export function ContactSection() {
  const { language } = useLanguage();
  const vi = language === 'vi';

  return (
    <section className={styles.section} aria-labelledby="contact-title">
      <ThemeWave tone="light" />
      <div className={styles.container}>
        <div className={styles.heading}>
          <span>MCOLLECTION</span>
          <h2 id="contact-title">{vi ? 'Liên hệ ngay với chúng tôi' : 'Get in touch with us'}</h2>
          <p>
            {vi
              ? 'Để lại lời nhắn tại biểu mẫu hoặc gửi email trực tiếp. Chúng tôi luôn sẵn lòng lắng nghe và phản hồi bạn.'
              : 'Leave a message using the form or email us directly. We are always happy to listen and respond.'}
          </p>
        </div>
        <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
          <ThemeWave tone="form" />
          <div className={styles.grid}>
            <label>
              {vi ? 'Họ và tên' : 'Full name'}
              <input
                type="text"
                name="name"
                autoComplete="name"
                required
                placeholder={vi ? 'Nhập họ và tên' : 'Enter your full name'}
              />
            </label>
            <label>
              {vi ? 'Số điện thoại' : 'Phone number'}
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                required
                placeholder={vi ? 'Nhập số điện thoại' : 'Enter your phone number'}
              />
            </label>
            <label>
              Email
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder={vi ? 'Nhập địa chỉ email' : 'Enter your email address'}
              />
            </label>
            <label>
              {vi ? 'Chủ đề' : 'Subject'}
              <input
                type="text"
                name="subject"
                required
                placeholder={vi ? 'Nhập chủ đề' : 'Enter a subject'}
              />
            </label>
            <label className={styles.message}>
              {vi ? 'Tin nhắn' : 'Message'}
              <textarea
                name="message"
                rows={5}
                required
                placeholder={vi ? 'Nhập lời nhắn của bạn' : 'Write your message'}
              />
            </label>
          </div>
          <div className={styles.actions}>
            <p>
              {vi
                ? 'Chức năng gửi tin nhắn đang được cập nhật.'
                : 'Message sending is coming soon.'}
            </p>
            <button type="submit" disabled>
              <span>{vi ? 'Liên hệ' : 'Contact'}</span>
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M8.82 2.3 14.67 8.15 8.82 13.99M1.67 8.15h12.52"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
