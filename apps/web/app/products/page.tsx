import { Suspense } from 'react';
import { ProductsView } from './products-view';
import { publicPageMetadata } from '@/lib/seo';

export const metadata = publicPageMetadata({
  title: 'All products',
  description:
    'Browse every product on the marketplace. Filter by category, sort by price or popularity and compare vendors.',
  path: '/products',
});

export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <ProductsView />
    </Suspense>
  );
}
