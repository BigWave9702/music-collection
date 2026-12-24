'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { AdminDashboard } from './dashboard';
import { overviewSections, type OverviewSection } from './overview-sections';

export function AccountLayout({
  children,
  user,
}: {
  children: ReactNode;
  user: { displayName: string; email: string };
}) {
  const path = usePathname();
  const slug = path.split('/').filter(Boolean).pop();
  const name = slug === 'info' ? 'profile' : slug;
  const section =
    name && Object.hasOwn(overviewSections, name) ? (name as OverviewSection) : undefined;
  return (
    <AdminDashboard basePath="/admin" user={user} section={section}>
      {children}
    </AdminDashboard>
  );
}
