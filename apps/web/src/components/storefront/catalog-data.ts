export type Release = {
  title: string;
  artist: string;
  year: number;
  format: string;
  genre: string;
  country: string;
  art: number;
  kind?: 'album' | 'single';
  featured?: boolean;
  coverUrl?: string;
};
export const releases: Release[] = [
  {
    title: 'UTOPIA',
    artist: 'Travis Scott',
    year: 2023,
    format: 'Digital',
    genre: 'Hip Hop',
    country: 'Mỹ',
    art: 2,
    kind: 'album',
    featured: true,
    coverUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/09/7d/b0/097db06f-8403-3cf7-7510-139e570ca66b/196871341882.jpg/592x592bf.webp',
  },
  {
    title: 'ASTROWORLD',
    artist: 'Travis Scott',
    year: 2018,
    format: 'Digital',
    genre: 'Hip Hop',
    country: 'Mỹ',
    art: 3,
    kind: 'album',
    featured: true,
    coverUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/30/66/90/306690d4-2a29-402e-e406-6b319ce7731a/886447227169.jpg/592x592bf.webp',
  },
  {
    title: 'Birds in the Trap Sing McKnight',
    artist: 'Travis Scott',
    year: 2016,
    format: 'Digital',
    genre: 'Hip Hop',
    country: 'Mỹ',
    art: 4,
    kind: 'album',
    coverUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/50/f7/a3/50f7a39d-3bd5-28e9-0264-532f08b5b810/886446074726.jpg/592x592bf.webp',
  },
  {
    title: 'Rodeo',
    artist: 'Travis Scott',
    year: 2015,
    format: 'Digital',
    genre: 'Hip Hop',
    country: 'Mỹ',
    art: 5,
    kind: 'album',
    featured: true,
    coverUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/71/87/78/7187786f-70af-fd36-fc7f-a4ba61b65d98/886445454987.jpg/592x592bf.webp',
  },
  {
    title: 'Days Before Rodeo',
    artist: 'Travis Scott',
    year: 2014,
    format: 'Digital',
    genre: 'Hip Hop',
    country: 'Mỹ',
    art: 6,
    kind: 'album',
    coverUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/30/98/ed/3098ed0e-537d-4230-d893-2e7218a3bdf1/196871381420.jpg/592x592bf.webp',
  },
  {
    title: 'HIGHEST IN THE ROOM',
    artist: 'Travis Scott',
    year: 2019,
    format: 'Digital',
    genre: 'Hip Hop',
    country: 'Mỹ',
    art: 7,
    kind: 'single',
    featured: true,
    coverUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music114/v4/30/5f/c4/305fc4b4-155d-8e67-7c7a-8eb35032fbcb/886448042792.jpg/592x592bb.webp',
  },
  {
    title: '4X4',
    artist: 'Travis Scott',
    year: 2025,
    format: 'Digital',
    genre: 'Hip Hop',
    country: 'Mỹ',
    art: 8,
    kind: 'single',
    coverUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/c4/3d/3b/c43d3b9d-90ba-0cdd-9614-17f9b034163d/196872779820.jpg/592x592bf.webp',
  },
  {
    title: 'After Hours',
    artist: 'Nova',
    year: 2026,
    format: 'Vinyl',
    genre: 'Pop',
    country: 'Việt Nam',
    art: 0,
  },
  {
    title: 'Neon Bloom',
    artist: 'Rei',
    year: 2025,
    format: 'CD',
    genre: 'Electronic',
    country: 'Việt Nam',
    art: 1,
  },
  {
    title: 'Motion',
    artist: 'Juno',
    year: 2026,
    format: 'Vinyl',
    genre: 'Hip Hop',
    country: 'Việt Nam',
    art: 2,
  },
  {
    title: 'Soul Signal',
    artist: 'Sol & The City',
    year: 2024,
    format: 'CD',
    genre: 'Soul',
    country: 'Việt Nam',
    art: 3,
  },
  {
    title: 'Echoes in Blue',
    artist: 'The Haze',
    year: 2025,
    format: 'Cassette',
    genre: 'Rock',
    country: 'Anh',
    art: 4,
  },
  {
    title: 'Slow Waves',
    artist: 'Minh An',
    year: 2023,
    format: 'Vinyl',
    genre: 'Jazz',
    country: 'Việt Nam',
    art: 5,
  },
  {
    title: 'Daydream',
    artist: 'Lumi',
    year: 2025,
    format: 'CD',
    genre: 'Pop',
    country: 'Việt Nam',
    art: 6,
  },
  {
    title: 'Midnight Radio',
    artist: 'Maya Lane',
    year: 2024,
    format: 'Vinyl',
    genre: 'Hip Hop',
    country: 'Mỹ',
    art: 7,
  },
  {
    title: 'Sunday Tape',
    artist: 'Lofi Club',
    year: 2022,
    format: 'Cassette',
    genre: 'Electronic',
    country: 'Việt Nam',
    art: 8,
  },
  {
    title: 'City Lights',
    artist: 'Orbit',
    year: 2026,
    format: 'CD',
    genre: 'Hip Hop',
    country: 'Hàn Quốc',
    art: 1,
  },
  {
    title: 'Dreamscape',
    artist: 'Wave',
    year: 2023,
    format: 'Vinyl',
    genre: 'Electronic',
    country: 'Anh',
    art: 4,
  },
  {
    title: 'Golden Hour',
    artist: 'Elio',
    year: 2024,
    format: 'CD',
    genre: 'Jazz',
    country: 'Mỹ',
    art: 5,
  },
  {
    title: 'Soft Focus',
    artist: 'Lyra',
    year: 2025,
    format: 'Vinyl',
    genre: 'Pop',
    country: 'Hàn Quốc',
    art: 8,
  },
  {
    title: 'Late Night',
    artist: 'Aeri',
    year: 2022,
    format: 'Cassette',
    genre: 'Soul',
    country: 'Việt Nam',
    art: 3,
  },
  {
    title: 'Echo Chamber',
    artist: 'Aura',
    year: 2021,
    format: 'CD',
    genre: 'Rock',
    country: 'Mỹ',
    art: 2,
  },
];
export const artists = Array.from(
  new Map(
    releases.map((release) => [
      release.artist,
      {
        name: release.artist,
        art: release.art,
        country: release.country,
        genre: release.genre,
        releaseTitle: release.title,
      },
    ]),
  ).values(),
);

export function artistSlug(name: string) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
