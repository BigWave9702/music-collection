'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { AdminDashboard } from './dashboard';

export function UsersLayout({
  user,
  children,
}: {
  user: { displayName: string; email: string };
  children: ReactNode;
}) {
  const path = usePathname().replace(/\/$/, '');
  const usersSubpage =
    path === '/admin/users'
      ? undefined
      : path === '/admin/users/new'
        ? 'create'
        : path.endsWith('/edit')
          ? 'edit'
          : 'details';
  return (
    <AdminDashboard basePath="/admin" section="users-list" user={user} usersSubpage={usersSubpage}>
      {children}
    </AdminDashboard>
  );
}
