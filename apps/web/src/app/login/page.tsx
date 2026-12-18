import type { Metadata } from 'next';
import { LoginForm } from '../../components/login-form';
export const metadata: Metadata = {
  title: 'Đăng nhập',
  description: 'Đăng nhập MCollection để quản lý tài khoản và bộ sưu tập âm nhạc của bạn.',
};
export default function LoginPage() {
  return <LoginForm />;
}
