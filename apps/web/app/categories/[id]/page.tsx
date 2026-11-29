import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CategoryView } from './category-view';
import { absoluteUrl, siteName } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const title = 'Category';
  const description = `Browse products in this category on ${siteName}.`;

  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(`/categories/${id}`) },
    openGraph: {
      type: 'website',
      url: absoluteUrl(`/categories/${id}`),
      siteName,
      title,
      description,
    },
    twitter: { card: 'summary_large_image', title, description },
    robots: { index: true, follow: true },
  };
}

export default function CategoryPage() {
  return (
    <Suspense fallback={null}>
      <CategoryView />
    </Suspense>
  );
}
