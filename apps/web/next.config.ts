import type { NextConfig } from 'next';

// The browser only talks to the Next origin; this rewrite proxies `/api/*`
// to the Hono backend so cookies and LAN/phone testing work without CORS.
const apiOrigin = process.env.API_ORIGIN ?? 'http://localhost:8000';

// Next blocks dev assets from origins it does not recognise, which leaves a
// phone with rendered HTML that never hydrates (every button appears dead).
// Keep the machine's LAN address plus anything supplied by the environment.
const lanDevOrigins = ['192.168.100.110', '10.0.3.1'];
const configuredDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  transpilePackages: ['@ecomerece/frontend', '@ecomerece/shared'],
  allowedDevOrigins: [...lanDevOrigins, ...configuredDevOrigins],
  images: {
    // Product imagery is uploaded to a CDN whose host is configured per
    // environment, so the allow-list is intentionally host-agnostic.
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${apiOrigin}/:path*` }];
  },
};

export default nextConfig;
