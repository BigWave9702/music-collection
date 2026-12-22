import { AdminDashboard } from '../../../components/admin/dashboard';
import { requireAdmin } from '../../../lib/require-admin';

export default async function AdminDashboardPage() {
  const user = await requireAdmin();
  return <AdminDashboard basePath="/admin" user={user} />;
}
