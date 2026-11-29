import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProductView } from './product-view';
import { absoluteUrl, siteName } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const title = 'Product details';
  const description = `View pricing, variants and verified reviews for this product on ${siteName}.`;

  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(`/products/${id}`) },
    openGraph: {
      type: 'website',
      url: absoluteUrl(`/products/${id}`),
      siteName,
      title,
      description,
    },
    twitter: { card: 'summary_large_image', title, description },
    robots: { index: true, follow: true },
  };
}

export default function ProductPage() {
  return (
    <Suspense fallback={null}>
      <ProductView />
    </Suspense>
  );
}
