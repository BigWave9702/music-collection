export type FilterKey =
  | 'format'
  | 'genre'
  | 'style'
  | 'decade'
  | 'recording'
  | 'country'
  | 'size'
  | 'speed'
  | 'channels'
  | 'description'
  | 'issue'
  | 'edition'
  | 'discType'
  | 'tapeWidth'
  | 'fileType';
export type FilterRelease = {
  title: string;
  year: number;
  format: string;
  genre: string;
  country: string;
};
type FilterGroup = {
  key: FilterKey;
  vi: string;
  en: string;
  options: string[];
  searchable?: boolean;
};

export const filterGroups: FilterGroup[] = [
  {
    key: 'format',
    vi: 'Định dạng',
    en: 'Format',
    searchable: true,
    options: ['Vinyl', 'CD', 'File', 'Cassette', 'CDr', 'DVD'],
  },
  {
    key: 'genre',
    vi: 'Thể loại',
    en: 'Genre',
    searchable: true,
    options: ['Hip Hop', 'Pop', 'Electronic', 'Rock', 'Jazz', 'Soul'],
  },
  {
    key: 'style',
    vi: 'Phong cách',
    en: 'Style',
    searchable: true,
    options: ['Pop Rap', 'Trap', 'Pop Rock', 'House', 'Vocal', 'Experimental', 'Punk', 'Soul Jazz'],
  },
  {
    key: 'decade',
    vi: 'Thập niên',
    en: 'Decade',
    options: ['2020', '2010', '2000', '1990', '1980', '1970'],
  },
  {
    key: 'recording',
    vi: 'Loại bản thu',
    en: 'Recording',
    options: ['Album', 'Single', 'Compilation', 'EP', 'Maxi-Single', 'Mixtape'],
  },
  {
    key: 'country',
    vi: 'Quốc gia',
    en: 'Country',
    searchable: true,
    options: ['Việt Nam', 'Mỹ', 'Anh', 'Hàn Quốc', 'Nhật Bản', 'Pháp'],
  },
  { key: 'size', vi: 'Kích thước', en: 'Size', options: ['LP', '7"', '12"', '10"', 'Mini', '5"'] },
  {
    key: 'speed',
    vi: 'Tốc độ',
    en: 'Speed',
    options: ['45 RPM', '33 ⅓ RPM', '78 RPM', '7 ½ ips', '80 RPM', '3 ¾ ips'],
  },
  {
    key: 'channels',
    vi: 'Kênh âm thanh',
    en: 'Channels',
    options: ['Stereo', 'Mono', 'Multichannel', '4-Track Stereo', 'Quadraphonic'],
  },
  {
    key: 'description',
    vi: 'Mô tả định dạng',
    en: 'Format Description',
    searchable: true,
    options: ['Single Sided', 'NTSC', 'Styrene', 'PAL', 'Picture Disc', 'Colored Vinyl'],
  },
  {
    key: 'issue',
    vi: 'Loại phát hành',
    en: 'Issue',
    options: ['Reissue', 'Promo', 'Unofficial Release', 'Remastered', 'Repress', 'Original'],
  },
  {
    key: 'edition',
    vi: 'Phiên bản',
    en: 'Edition',
    options: [
      'Limited Edition',
      'Numbered',
      'Club Edition',
      'Special Edition',
      'Deluxe Edition',
      'Standard Edition',
    ],
  },
  {
    key: 'discType',
    vi: 'Loại đĩa',
    en: 'Disc Type',
    options: ['DVD-Video', 'Enhanced', 'CD-ROM', 'Copy Protected', 'HDCD'],
  },
  { key: 'tapeWidth', vi: 'Khổ băng', en: 'Tape Width', options: ['¼"', '½"', '⅛"'] },
  {
    key: 'fileType',
    vi: 'Loại tệp',
    en: 'File Type',
    options: ['MP3', 'FLAC', 'WAV', 'AAC', 'AIFF', 'OGG'],
  },
];

const mockStyles: Record<string, string[]> = {
  'Hip Hop': ['Pop Rap', 'Trap'],
  Pop: ['Vocal', 'Pop Rock'],
  Electronic: ['House', 'Experimental'],
  Rock: ['Pop Rock', 'Punk'],
  Jazz: ['Soul Jazz', 'Experimental'],
  Soul: ['Vocal', 'Soul Jazz'],
};

// Temporary attributes keep the sample filters usable until the catalog API supplies real metadata.
export function getFilterValue(release: FilterRelease, key: FilterKey, index: number): string {
  switch (key) {
    case 'format':
    case 'genre':
    case 'country':
      return release[key];
    case 'style':
      return mockStyles[release.genre]?.[index % 2] ?? '';
    case 'decade':
      return String(Math.floor(release.year / 10) * 10);
    case 'recording':
      return ['Album', 'Single', 'EP', 'Compilation', 'Mixtape'][index % 5];
    case 'size':
      return release.format === 'Vinyl' ? ['LP', '12"', '7"'][index % 3] : '';
    case 'speed':
      return release.format === 'Vinyl'
        ? index % 2
          ? '45 RPM'
          : '33 ⅓ RPM'
        : release.format === 'Cassette'
          ? '3 ¾ ips'
          : '';
    case 'channels':
      return index % 4 === 0 ? 'Mono' : 'Stereo';
    case 'description':
      return release.format === 'Vinyl' ? (index % 2 ? 'Picture Disc' : 'Colored Vinyl') : '';
    case 'issue':
      return index % 3 === 0 ? 'Reissue' : index % 3 === 1 ? 'Remastered' : 'Original';
    case 'edition':
      return index % 3 === 0
        ? 'Limited Edition'
        : index % 3 === 1
          ? 'Deluxe Edition'
          : 'Standard Edition';
    case 'discType':
      return release.format === 'CD' && index % 2 === 1 ? 'Enhanced' : '';
    case 'tapeWidth':
      return release.format === 'Cassette' ? '⅛"' : '';
    case 'fileType':
      return '';
  }
}
