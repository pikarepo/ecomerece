import type { Metadata } from 'next';
import { Suspense } from 'react';
import { VendorView } from './vendor-view';
import { absoluteUrl, siteName } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const title = 'Vendor store';
  const description = `Browse this seller's catalogue and verification details on ${siteName}.`;

  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(`/vendors/${id}`) },
    openGraph: {
      type: 'website',
      url: absoluteUrl(`/vendors/${id}`),
      siteName,
      title,
      description,
    },
    twitter: { card: 'summary_large_image', title, description },
    robots: { index: true, follow: true },
  };
}

export default function VendorPage() {
  return (
    <Suspense fallback={null}>
      <VendorView />
    </Suspense>
  );
}
