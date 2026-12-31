import { releases } from './catalog-data';

const rodeo = releases.find(
  (release) => release.artist === 'Travis Scott' && release.title === 'Rodeo',
);

export const masters = rodeo
  ? [
      {
        slug: 'travis-scott-rodeo',
        title: rodeo.title,
        artist: rodeo.artist,
        year: rodeo.year,
        kind: 'album' as const,
        coverUrl: rodeo.coverUrl,
        tracks: [
          'Pornography',
          'Oh My Dis Side',
          '3500',
          'Wasted',
          '90210',
          'Pray 4 Love',
          'Nightcrawler',
          'Piss on Your Grave',
          'Antidote',
          'Impossible',
          "Maria I'm Drunk",
          'Flying High',
          'I Can Tell',
          'Apple Pie',
        ],
      },
    ]
  : [];

export function masterHref(artist: string, title: string) {
  const master = masters.find((item) => item.artist === artist && item.title === title);
  return master ? `/masters/${master.slug}` : undefined;
}
