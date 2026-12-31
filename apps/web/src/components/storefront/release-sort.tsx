'use client';

import { CatalogSelect } from './catalog-select';

export type ReleaseSort = 'trending' | 'titleAsc' | 'titleDesc';
const options: { value: string; en: string; vi: string; available: boolean }[] = [
  { value: 'relevance', en: 'Relevance', vi: 'Mức độ liên quan', available: false },
  { value: 'additions', en: 'Latest Additions', vi: 'Mới thêm', available: false },
  { value: 'edits', en: 'Latest Edits', vi: 'Mới chỉnh sửa', available: false },
  { value: 'titleAsc', en: 'Title, A-Z', vi: 'Tên, A-Z', available: true },
  { value: 'titleDesc', en: 'Title, Z-A', vi: 'Tên, Z-A', available: true },
  { value: 'collected', en: 'Most Collected', vi: 'Được sưu tập nhiều nhất', available: false },
  { value: 'wanted', en: 'Most Wanted', vi: 'Được mong muốn nhiều nhất', available: false },
  { value: 'trending', en: 'Trending', vi: 'Xu hướng', available: true },
];

export function ReleaseSortMenu({
  value,
  onChange,
  vi,
}: {
  value: ReleaseSort;
  onChange: (value: ReleaseSort) => void;
  vi: boolean;
}) {
  return (
    <CatalogSelect
      label={vi ? 'S\u1eafp x\u1ebfp' : 'Sort'}
      value={value as string}
      onChange={(next) => onChange(next as ReleaseSort)}
      options={options.map((option) => ({
        value: option.value,
        label: vi ? option.vi : option.en,
        disabled: !option.available,
        title: !option.available
          ? vi
            ? 'Ch\u01b0a c\u00f3 d\u1eef li\u1ec7u \u0111\u1ec3 s\u1eafp x\u1ebfp'
            : 'Sort data is not available yet'
          : undefined,
      }))}
    />
  );
}
