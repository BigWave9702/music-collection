import { notFound } from 'next/navigation';
import { AdminDashboard } from '../../../../components/admin/dashboard';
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
  const page = section === 'info' ? 'profile' : section;
  if (section === 'profile' || !Object.hasOwn(overviewSections, page)) notFound();
  return <AdminDashboard basePath="/admin" section={page as OverviewSection} user={user} />;
}
