import type { ReactNode } from 'react';
import { AccountLayout } from '../../../components/admin/account-layout';
import { requireAdmin } from '../../../lib/require-admin';

export default async function ProfileLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin();
  return <AccountLayout user={user}>{children}</AccountLayout>;
}
