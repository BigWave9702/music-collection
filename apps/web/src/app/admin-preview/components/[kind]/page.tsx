import { notFound } from 'next/navigation';
import { ComponentGallery } from '../../../../components/admin/component-gallery';

const componentNames = [
  'badge',
  'buttons',
  'input',
  'form-layouts',
  'form-custom',
  'form-validation',
  'orders-table',
];

export default async function ComponentPage({ params }: { params: Promise<{ kind: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { kind } = await params;
  if (!componentNames.includes(kind)) notFound();
  return <ComponentGallery kind={kind} />;
}
