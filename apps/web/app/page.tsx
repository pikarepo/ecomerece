import type { Metadata } from 'next';
import { HomeView } from './home-view';
import { absoluteUrl, siteDescription, siteName, siteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  title: `${siteName} — Multi-vendor marketplace`,
  description: siteDescription,
  alternates: { canonical: siteUrl },
  robots: { index: true, follow: true },
};

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    description: siteDescription,
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${absoluteUrl('/products')}?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Escaping `<` prevents a `</script>` sequence in data from closing the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <HomeView />
    </>
  );
}
