import { notFound } from 'next/navigation';
import { StoreHeader } from '../../../../components/storefront/store-header';
import { StoreFooter } from '../../../../components/storefront/store-footer';
import { ArtistDiscography } from '../../../../components/storefront/artist-discography';
import { artists, artistSlug, releases } from '../../../../components/storefront/catalog-data';

export default async function ArtistDiscographyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artist = artists.find((item) => artistSlug(item.name) === slug);
  if (!artist) notFound();
  return (
    <>
      <StoreHeader />
      <main>
        <ArtistDiscography
          artist={artist}
          releases={releases.filter((item) => item.artist === artist.name)}
        />
      </main>
      <StoreFooter />
    </>
  );
}
