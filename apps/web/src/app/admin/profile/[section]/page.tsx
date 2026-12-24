import { notFound, redirect } from 'next/navigation';
import { AccountContent } from '../../../../components/admin/account-content';
import { requireAdmin } from '../../../../lib/require-admin';
import {
  overviewSections,
  type OverviewSection,
} from '../../../../components/admin/overview-sections';

export default async function AccountSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const user = await requireAdmin();
  const { section } = await params;
  if (section === 'roles') redirect('/admin/roles');
  if (section === 'users-list') redirect('/admin/users');
  const page = section === 'info' ? 'profile' : section;
  if (section === 'profile' || !Object.hasOwn(overviewSections, page)) notFound();
  return <AccountContent section={page as OverviewSection} user={user} />;
}
