import type { Metadata } from 'next';
import { PasswordRecovery } from '../../components/password-recovery';

export const metadata: Metadata = { title: 'Đặt lại mật khẩu' };
export default function ResetPasswordPage() {
  return <PasswordRecovery reset />;
}
