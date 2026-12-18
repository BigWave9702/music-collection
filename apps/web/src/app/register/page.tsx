import type { Metadata } from 'next';
import RegistrationForm from '../../components/registration-form';
export const metadata: Metadata = {
  title: 'Đăng ký',
  description:
    'Tạo tài khoản MCollection để bắt đầu lưu giữ và quản lý bộ sưu tập âm nhạc của bạn.',
};
export default function RegisterPage() {
  return <RegistrationForm />;
}
