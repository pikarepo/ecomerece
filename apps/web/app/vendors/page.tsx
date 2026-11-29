import { Suspense } from 'react';
import { VendorsView } from './vendors-view';
import { publicPageMetadata } from '@/lib/seo';

export const metadata = publicPageMetadata({
  title: 'Vendors',
  description:
    'Meet the independent sellers on the marketplace. Compare stores, check verification and browse their catalogues.',
  path: '/vendors',
});

export default function VendorsPage() {
  return (
    <Suspense fallback={null}>
      <VendorsView />
    </Suspense>
  );
}
