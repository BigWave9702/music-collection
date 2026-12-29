import styles from './page.module.css';
import { StoreHeader } from '../components/storefront/store-header';
import { HomeReleases } from '../components/storefront/home-releases';
import { StoreFooter } from '../components/storefront/store-footer';

export default function HomePage() {
  return (
    <>
      <StoreHeader overlay />
      <main>
        <section className={styles.hero} aria-label="Video giới thiệu MCollection">
          <video
            className={styles.heroVideo}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          >
            <source src="/banner-mock.mp4" type="video/mp4" />
          </video>
        </section>
        <HomeReleases />
      </main>
      <StoreFooter />
    </>
  );
}
