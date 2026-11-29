'use client';

import { useGetMyCart } from '@ecomerece/frontend';
import { LayoutDashboard, LogOut, Menu, ShoppingBag, Store, UserRound, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { ThemeToggle } from '@/components/theme-provider';
import { buttonClassName } from '@/components/ui/button';
import { cn, initials } from '@/lib/utils';

const PUBLIC_NAV = [
  { href: '/products', label: 'Products' },
  { href: '/categories', label: 'Categories' },
  { href: '/vendors', label: 'Vendors' },
  { href: '/reviews', label: 'Reviews' },
];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { signedIn, profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const drawerOpen = open && openedAt === pathname;

  const cartQuery = useGetMyCart({ enabled: signedIn });
  const cartCount = signedIn
    ? (cartQuery.data?.items ?? []).reduce((total, item) => total + item.quantity, 0)
    : 0;

  function toggleDrawer() {
    setOpenedAt(pathname);
    setOpen((current) => !current);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center gap-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-sm">
            <Store className="size-5" aria-hidden />
          </span>
          <span className="hidden leading-none sm:block">
            <span className="block text-base font-extrabold tracking-tight">Ecomerece</span>
            <span className="block text-[11px] font-medium text-muted-foreground">Marketplace</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="ml-2 hidden items-center gap-1 lg:flex">
          {PUBLIC_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item.href) ? 'page' : undefined}
              className={cn(
                'rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isActive(pathname, item.href)
                  ? 'bg-primary-soft text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />

          <Link
            href="/cart"
            aria-label={`Cart${cartCount ? `, ${cartCount} items` : ''}`}
            className={cn(buttonClassName({ variant: 'ghost', size: 'icon' }), 'relative')}
          >
            <ShoppingBag aria-hidden />
            {cartCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 grid min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold leading-4 text-primary-foreground">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            ) : null}
          </Link>

          {signedIn ? (
            <div className="hidden sm:block">
              <Link
                href="/account"
                aria-label="Your account"
                className={cn(buttonClassName({ variant: 'outline', size: 'sm' }), 'gap-2 px-2.5')}
              >
                <span className="grid size-6 place-items-center rounded-full bg-primary-soft text-[11px] font-bold text-primary">
                  {initials(profile?.fullName)}
                </span>
                <span className="max-w-24 truncate">{profile?.fullName ?? 'Account'}</span>
              </Link>
            </div>
          ) : (
            <div className="hidden sm:block">
              <Link href="/auth" className={buttonClassName({ variant: 'default', size: 'sm' })}>
                Sign in
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={toggleDrawer}
            aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={drawerOpen}
            aria-controls="mobile-menu"
            className={buttonClassName({ variant: 'ghost', size: 'icon', className: 'lg:hidden' })}
          >
            {drawerOpen ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>

      {drawerOpen ? (
        <div id="mobile-menu" className="border-t border-border bg-surface lg:hidden">
          <nav aria-label="Mobile" className="container-page grid gap-1 py-3">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  'flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold',
                  isActive(pathname, item.href)
                    ? 'bg-primary-soft text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {item.label}
              </Link>
            ))}

            <div className="my-2 h-px bg-border" />

            {signedIn ? (
              <>
                <Link
                  href="/account"
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-muted"
                >
                  <UserRound className="size-4" aria-hidden /> Account
                </Link>
                {profile?.role === 'admin' || profile?.role === 'vendor' ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-muted"
                  >
                    <LayoutDashboard className="size-4" aria-hidden /> Dashboard
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    void signOut();
                  }}
                  className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-left text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <LogOut className="size-4" aria-hidden /> Sign out
                </button>
              </>
            ) : (
              <Link
                href="/auth"
                onClick={() => setOpen(false)}
                className={buttonClassName({ className: 'w-full' })}
              >
                Sign in
              </Link>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
