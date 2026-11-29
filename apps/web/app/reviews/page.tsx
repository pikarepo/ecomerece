import { Suspense } from 'react';
import { ReviewsView } from './reviews-view';
import { publicPageMetadata } from '@/lib/seo';

export const metadata = publicPageMetadata({
  title: 'Customer reviews',
  description:
    'Read verified customer reviews across the marketplace, from everyday essentials to specialist finds.',
  path: '/reviews',
});

export default function ReviewsPage() {
  return (
    <Suspense fallback={null}>
      <ReviewsView />
    </Suspense>
  );
}
