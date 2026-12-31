import { notFound } from 'next/navigation';
import { StoreHeader } from '../../../../components/storefront/store-header';
import { StoreFooter } from '../../../../components/storefront/store-footer';
import { ArtistDiscovery } from '../../../../components/storefront/artist-discovery';
import { artists, artistSlug } from '../../../../components/storefront/catalog-data';
import styles from '../../../../components/storefront/artist-profile.module.css';

export default async function ArtistDiscoveryPage({
  params,
}: {
  params: Promise<{ slug: string; section: string }>;
}) {
  const { slug, section } = await params;
  const artist = artists.find((item) => artistSlug(item.name) === slug);
  if (!artist || (section !== 'fans' && section !== 'appearances')) notFound();
  return (
    <>
      <StoreHeader />
      <main className={styles.page}>
        <div className={`${styles.container} ${styles.fullVideos}`}>
          <ArtistDiscovery artist={artist} full={section} />
        </div>
      </main>
      <StoreFooter />
    </>
  );
}
