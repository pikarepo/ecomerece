import type { Metadata } from 'next';

const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_URL;
const fallbackUrl = 'http://localhost:3000';

export const siteUrl = (
  configuredUrl
    ? configuredUrl.startsWith('http')
      ? configuredUrl
      : `https://${configuredUrl}`
    : fallbackUrl
).replace(/\/$/, '');

export const siteName = 'Ecomerece';
export const siteDescription =
  'A multi-vendor marketplace for everyday essentials: browse products, compare vendors and track your orders.';

export function absoluteUrl(path = '/'): string {
  return `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

export function publicPageMetadata({
  title,
  description = siteDescription,
  path = '/',
}: {
  title: string;
  description?: string;
  path?: string;
}): Metadata {
  const url = absoluteUrl(path);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      siteName,
      title,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    robots: { index: true, follow: true },
  };
}

export const noIndex: Metadata['robots'] = {
  index: false,
  follow: false,
  googleBot: { index: false, follow: false },
};
