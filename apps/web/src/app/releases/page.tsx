import { StoreHeader } from '../../components/storefront/store-header';
import { StoreFooter } from '../../components/storefront/store-footer';
import { ReleaseCatalog } from '../../components/storefront/release-catalog';

export default function ReleasesPage() {
  return (
    <>
      <StoreHeader />
      <main>
        <ReleaseCatalog />
      </main>
      <StoreFooter />
    </>
  );
}
