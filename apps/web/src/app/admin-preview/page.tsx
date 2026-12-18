import { notFound } from 'next/navigation';
import { AdminDashboard } from '../../components/admin/dashboard';

export default function AdminPreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <AdminDashboard />;
}
