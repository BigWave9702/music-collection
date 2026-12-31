'use client';

import { CatalogSelect } from './catalog-select';

export function ReleasePageSize({
  value,
  onChange,
  vi,
}: {
  value: number;
  onChange: (value: number) => void;
  vi: boolean;
}) {
  return (
    <CatalogSelect
      label={vi ? 'Hiển thị' : 'Show'}
      value={String(value)}
      onChange={(next) => onChange(Number(next))}
      options={[12, 25, 50, 100].map((size) => ({ value: String(size), label: String(size) }))}
    />
  );
}
