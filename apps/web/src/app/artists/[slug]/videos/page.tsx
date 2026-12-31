import { notFound } from 'next/navigation';
import { StoreHeader } from '../../../../components/storefront/store-header';
import { StoreFooter } from '../../../../components/storefront/store-footer';
import { ArtistVideos } from '../../../../components/storefront/artist-videos';
import { artists, artistSlug } from '../../../../components/storefront/catalog-data';
import styles from '../../../../components/storefront/artist-profile.module.css';

export default async function ArtistVideosPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const artist = artists.find((item) => artistSlug(item.name) === slug);
  if (!artist) notFound();
  return (
    <>
      <StoreHeader />
      <main className={styles.page}>
        <div className={`${styles.container} ${styles.fullVideos}`}>
          <ArtistVideos artistName={artist.name} full />
        </div>
      </main>
      <StoreFooter />
    </>
  );
}
