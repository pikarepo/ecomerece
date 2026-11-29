import { Suspense } from 'react';
import { CategoriesView } from './categories-view';
import { publicPageMetadata } from '@/lib/seo';

export const metadata = publicPageMetadata({
  title: 'Categories',
  description:
    'Browse the marketplace by category, from pantry staples to home and garden, and jump straight into the products you need.',
  path: '/categories',
});

export default function CategoriesPage() {
  return (
    <Suspense fallback={null}>
      <CategoriesView />
    </Suspense>
  );
}
