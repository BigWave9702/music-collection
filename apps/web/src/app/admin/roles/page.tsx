import { AdminDashboard } from '../../../components/admin/dashboard';
import { requireAdmin } from '../../../lib/require-admin';

export default async function RolesPage() {
  const user = await requireAdmin();
  return <AdminDashboard basePath="/admin" section="roles" user={user} />;
}
