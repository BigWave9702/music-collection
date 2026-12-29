import { UserRegistrationPage } from '../../../../components/admin/user-registration-dialog';
import { requireAdmin } from '../../../../lib/require-admin';

export default async function NewUserPage() {
  await requireAdmin();
  return <UserRegistrationPage />;
}
