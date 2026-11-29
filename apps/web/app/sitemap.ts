import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo';

/**
 * Only public, crawlable routes are listed. Product, category and vendor detail
 * URLs are intentionally omitted: they are client-rendered and their ids are not
 * known at build time. Add them here once a server-side catalogue feed is exposed.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const routes: { path: string; priority: number; changeFrequency: 'daily' | 'weekly' }[] = [
    { path: '/', priority: 1, changeFrequency: 'daily' },
    { path: '/products', priority: 0.9, changeFrequency: 'daily' },
    { path: '/categories', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/vendors', priority: 0.7, changeFrequency: 'weekly' },
    { path: '/reviews', priority: 0.6, changeFrequency: 'weekly' },
  ];

  return routes.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
