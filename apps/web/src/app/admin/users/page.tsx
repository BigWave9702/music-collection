import { UsersPage as UsersList } from '../../../components/admin/users-page';
import { requireAdmin } from '../../../lib/require-admin';

export default async function UsersPage() {
  await requireAdmin();
  return <UsersList />;
}
