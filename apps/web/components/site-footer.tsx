'use client';

import { Store } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { siteName } from '@/lib/seo';

const columns = [
  {
    heading: 'Shop',
    links: [
      { href: '/products', label: 'All products' },
      { href: '/categories', label: 'Categories' },
      { href: '/vendors', label: 'Vendors' },
      { href: '/reviews', label: 'Reviews' },
    ],
  },
  {
    heading: 'Your account',
    links: [
      { href: '/account', label: 'Profile' },
      { href: '/account/orders', label: 'Orders' },
      { href: '/cart', label: 'Cart' },
    ],
  },
  {
    heading: 'For sellers',
    links: [
      { href: '/dashboard', label: 'Seller dashboard' },
      { href: '/account/vendor', label: 'Your store' },
    ],
  },
];

/**
 * Filled after hydration: cacheComponents rejects reading the current time
 * during prerender, and the year is not worth blocking the build for.
 */
function CurrentYear() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.textContent = String(new Date().getFullYear());
  }, []);

  return <span ref={ref} suppressHydrationWarning />;
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface-muted">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground">
              <Store className="size-5" aria-hidden />
            </span>
            <span className="text-base font-extrabold tracking-tight">{siteName}</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
            A marketplace built with small, independent sellers in mind. Browse, compare and buy
            with confidence.
          </p>
        </div>

        {columns.map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
              {column.heading}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-foreground/80 transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CurrentYear /> {siteName}. All rights reserved.
          </p>
          <p>
            Prices in USD. Orders are stored in our database and payments are processed securely on
            our server.
          </p>
        </div>
      </div>
    </footer>
  );
}
