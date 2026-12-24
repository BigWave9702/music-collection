'use client';
import { Button } from './ui/controls';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import styles from './theme.module.css';
import dropdownMotion from './ui/dropdown-motion.module.css';

type Language = 'vi' | 'en';
const translations: Record<string, string> = {
  'Welcome to': 'Chào mừng đến với',
  'Khám phá âm nhạc, lưu giữ những album yêu thích và xây dựng bộ sưu tập mang dấu ấn của riêng bạn.':
    'Discover music, save your favorite albums, and build a collection that is uniquely yours.',
  'Sign In': 'Đăng nhập',
  'Sign in': 'Đăng nhập',
  'Log in': 'Đăng nhập',
  'Sign Up': 'Đăng ký',
  'Sign Up Complete': 'Đăng ký thành công',
  'Verify Email': 'Xác minh email',
  'Your Admin Dashboard': 'Trang quản trị của bạn',
  Password: 'Mật khẩu',
  Name: 'Họ và tên',
  'Email Address': 'Địa chỉ email',
  'Confirm Password': 'Xác nhận mật khẩu',
  'Remember this Device': 'Ghi nhớ thiết bị này',
  'Forgot Password ?': 'Quên mật khẩu?',
  'New to MCollection?': 'Bạn mới đến với MCollection?',
  'Create an account': 'Tạo tài khoản',
  'Already have an Account?': 'Bạn đã có tài khoản?',
  'Verification Code': 'Mã xác minh',
  'Verify email': 'Xác minh email',
  'or sign in with': 'hoặc đăng nhập bằng',
  'or log in with': 'hoặc đăng nhập bằng',
  'or sign up with': 'hoặc đăng ký bằng',
  'Chưa hỗ trợ đăng nhập Google': 'Google sign-in is not supported yet',
  'Hãy nhập email': 'Enter your email',
  'Hãy nhập mật khẩu': 'Enter your password',
  'Hãy nhập họ và tên': 'Enter your full name',
  'Hãy nhập lại mật khẩu': 'Confirm your password',
  'Vui lòng nhập email.': 'Please enter your email.',
  'Email không hợp lệ.': 'Invalid email address.',
  'Vui lòng nhập mật khẩu.': 'Please enter your password.',
  'Vui lòng nhập họ và tên.': 'Please enter your full name.',
  'Họ và tên không được vượt quá 100 ký tự.': 'Your name must not exceed 100 characters.',
  'Vui lòng nhập địa chỉ email hợp lệ.': 'Please enter a valid email address.',
  'Mật khẩu phải có từ 8 đến 128 ký tự.': 'Password must be between 8 and 128 characters.',
  'Mật khẩu phải có từ 8 đến 15 ký tự.': 'Password must be between 8 and 15 characters.',
  'Mật khẩu không được chứa khoảng trắng.': 'Password must not contain whitespace.',
  'Mật khẩu phải gồm chữ thường, chữ in hoa, số và ký tự đặc biệt.':
    'Password must include lowercase and uppercase letters, a number, and a special character.',
  'Vui lòng xác nhận mật khẩu.': 'Please confirm your password.',
  'Mật khẩu xác nhận không trùng khớp.': 'Passwords do not match.',
  'Vui lòng nhập mã xác minh gồm 6 chữ số.': 'Please enter the 6-digit verification code.',
  'Chức năng đăng nhập chưa được kết nối với backend.':
    'Sign-in is not connected to the backend yet.',
  'Quá nhiều yêu cầu. Vui lòng thử lại sau.': 'Too many requests. Please try again later.',
  'Email hoặc mật khẩu không đúng, hoặc tài khoản không khả dụng.':
    'Invalid email or password, or account unavailable.',
  'Không thể đăng nhập. Vui lòng thử lại sau.': 'Unable to log in. Please try again later.',
  'Không thể kết nối máy chủ. Vui lòng thử lại sau.':
    'Unable to connect to the server. Please try again later.',
  'Không thể kết nối máy chủ. Vui lòng kiểm tra API đang chạy.':
    'Unable to connect to the server. Please check that the API is running.',
  'Máy chủ đang gặp sự cố. Vui lòng thử lại sau.':
    'The server is experiencing a problem. Please try again later.',
  'Thông tin đăng ký không hợp lệ. Vui lòng kiểm tra lại.':
    'The registration information is invalid. Please check it and try again.',
  'Mã xác minh đã được gửi. Mã có hiệu lực 3 phút.':
    'Verification code sent. It is valid for 3 minutes.',
  'Tài khoản đã được tạo thành công.': 'Your account has been created successfully.',
  'Đã gửi mã mới đến email của bạn.': 'A new code has been sent to your email.',
  'Đã xảy ra lỗi.': 'Something went wrong.',
  'Không gửi được mã.': 'Could not send the code.',
  'Email đã được sử dụng hoặc số lần yêu cầu quá giới hạn.':
    'Email is already in use or too many requests were made.',
  'Không gửi được email. Vui lòng thử lại sau.':
    'Could not send the email. Please try again later.',
  'Thông tin không hợp lệ, mã hết hạn hoặc quá số lần thử.':
    'Invalid information, expired code, or too many attempts.',
  'Đang xử lý…': 'Processing…',
  'Gửi lại mã': 'Resend code',
  'Thành phần mẫu': 'Components',
  'Giao diện mẫu · Chưa kết nối API': 'Preview · API not connected',
  'Giao diện mẫu · Dữ liệu minh họa · Chưa kết nối tài khoản hoặc API':
    'Preview · Sample data · Not connected to an account or API',
  'Thêm các trang khác sau khi đối chiếu mẫu.':
    'More pages will be added after reviewing the demo.',
  Dashboards: 'Bảng điều khiển',
  'Front End Pages': 'Trang giao diện',
  'Landing Page': 'Trang giới thiệu',
  Homepage: 'Trang chủ',
  'About Us': 'Giới thiệu',
  'Blog Details': 'Chi tiết bài viết',
  'Contact Us': 'Liên hệ',
  Portfolio: 'Danh mục',
  Pricing: 'Bảng giá',
  'Welcome Jonathan Deo': 'Chào mừng Jonathan Deo',
  'Check all the statastics': 'Theo dõi các số liệu thống kê',
  'New Leads': 'Khách hàng tiềm năng',
  Conversion: 'Chuyển đổi',
  Sales: 'Doanh số',
  Refunds: 'Hoàn tiền',
  Earnings: 'Thu nhập',
  'Sales Profit': 'Lợi nhuận bán hàng',
  Profit: 'Lợi nhuận',
  Expenses: 'Chi phí',
  'Profit this year': 'Lợi nhuận năm nay',
  'View Details': 'Xem chi tiết',
  'Product Sales': 'Doanh số sản phẩm',
  'Marketing Report': 'Báo cáo tiếp thị',
  Payments: 'Thanh toán',
  'Annual Profit': 'Lợi nhuận năm',
  'Last 7 days': '7 ngày gần đây',
  'Credit Card': 'Thẻ tín dụng',
  'Conversion Rate': 'Tỷ lệ chuyển đổi',
  'Added to Cart': 'Đã thêm vào giỏ',
  'Reached to Checkout': 'Đã đến thanh toán',
  'Top Performing Products': 'Sản phẩm nổi bật',
  'Recent Transactions': 'Giao dịch gần đây',
  'Product Name': 'Tên sản phẩm',
  Category: 'Danh mục',
  'Money added': 'Đã nạp tiền',
  'Bill payment': 'Thanh toán hóa đơn',
  'Money reversed': 'Đã hoàn tiền',
  'This is overview of the sales happened this month for the material website':
    'Tổng quan doanh số trong tháng của trang web mẫu',
};
type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (text: string) => string;
};
const LanguageContext = createContext<LanguageContextValue | null>(null);
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('vi');
  useEffect(() => {
    try {
      const saved = localStorage.getItem('mcollection-language');
      if (saved === 'vi' || saved === 'en') setLanguageState(saved);
    } catch {
      /* Storage may be unavailable. */
    }
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  function setLanguage(next: Language) {
    setLanguageState(next);
    try {
      localStorage.setItem('mcollection-language', next);
    } catch {
      /* Keep the choice for this session. */
    }
  }
  function t(text: string) {
    const translated = translations[text];
    if (!translated) return text;
    const vietnameseKey = /[^\u0020-\u007e]/.test(text);
    return (language === 'en' && vietnameseKey) || (language === 'vi' && !vietnameseKey)
      ? translated
      : text;
  }
  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('LanguageProvider is missing');
  return context;
}
export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  return (
    <div className={styles.language} ref={container}>
      <Button
        ref={trigger}
        type="button"
        className={styles.toggle}
        onClick={() => setOpen(!open)}
        aria-label={language === 'vi' ? 'Chọn ngôn ngữ' : 'Choose language'}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Flag language={language} />
      </Button>
      {open && (
        <div className={`${styles.languageMenu} ${dropdownMotion.rows}`}>
          {(['vi', 'en'] as const).map((option) => (
            <Button
              key={option}
              type="button"
              className={styles.languageOption}
              aria-current={language === option ? 'true' : undefined}
              onClick={() => {
                setLanguage(option);
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              <Flag language={option} />
              <span>{option === 'vi' ? 'Tiếng Việt' : 'English (UK)'}</span>
              {language === option && (
                <span className={styles.selected} aria-hidden="true">
                  ✓
                </span>
              )}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
function Flag({ language }: { language: Language }) {
  return language === 'vi' ? (
    <svg className={styles.flag} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#da251d" />
      <path
        fill="#ffdf00"
        d="m16 6 2.35 7.24h7.61l-6.16 4.47 2.35 7.24L16 20.48l-6.15 4.47 2.35-7.24-6.16-4.47h7.61z"
      />
    </svg>
  ) : (
    <svg className={styles.flag} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <clipPath id="language-uk-flag">
          <circle cx="16" cy="16" r="16" />
        </clipPath>
      </defs>
      <g clipPath="url(#language-uk-flag)">
        <path fill="#21468b" d="M0 0h32v32H0z" />
        <path d="M0 0l32 32M32 0 0 32" stroke="#fff" strokeWidth="7" />
        <path d="M0 0l32 32M32 0 0 32" stroke="#cf142b" strokeWidth="3" />
        <path d="M16 0v32M0 16h32" stroke="#fff" strokeWidth="10" />
        <path d="M16 0v32M0 16h32" stroke="#cf142b" strokeWidth="6" />
      </g>
    </svg>
  );
}
