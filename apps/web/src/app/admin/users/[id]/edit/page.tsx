import { UserDetailsPage } from '../../../../../components/admin/user-details-page';
import { requireAdmin } from '../../../../../lib/require-admin';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  return <UserDetailsPage id={id} editing />;
}
