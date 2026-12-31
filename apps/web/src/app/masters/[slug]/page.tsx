import { notFound } from 'next/navigation';
import { StoreHeader } from '../../../components/storefront/store-header';
import { StoreFooter } from '../../../components/storefront/store-footer';
import { MasterDetail } from '../../../components/storefront/master-detail';
import { masters } from '../../../components/storefront/master-data';

export default async function MasterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const master = masters.find((item) => item.slug === slug);
  if (!master) notFound();
  return (
    <>
      <StoreHeader sticky />
      <MasterDetail master={master} />
      <StoreFooter />
    </>
  );
}
