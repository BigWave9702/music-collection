import { notFound } from 'next/navigation';
import { AdminDashboard } from '../../../../components/admin/dashboard';
import {
  overviewSections,
  type OverviewSection,
} from '../../../../components/admin/overview-sections';

export default async function OverviewPage({ params }: { params: Promise<{ section: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { section } = await params;
  if (!Object.hasOwn(overviewSections, section)) notFound();
  return <AdminDashboard section={section as OverviewSection} />;
}
