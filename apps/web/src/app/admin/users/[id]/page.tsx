import { UserDetailsPage } from '../../../../components/admin/user-details-page';
import { requireAdmin } from '../../../../lib/require-admin';

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ updated?: string }>;
}) {
  await requireAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  return <UserDetailsPage id={id} editing={false} showSaved={query.updated === '1'} />;
}
