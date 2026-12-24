import type { ReactNode } from 'react';
import { UsersLayout } from '../../../components/admin/users-layout';
import { requireAdmin } from '../../../lib/require-admin';

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await requireAdmin();
  return <UsersLayout user={user}>{children}</UsersLayout>;
}
