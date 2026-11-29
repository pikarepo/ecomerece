'use client';

import {
  LayoutDashboard,
  MessageSquare,
  Package,
  ShoppingCart,
  Store,
  Tags,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useAuth } from '@/components/auth-provider';
import { ProtectedPage } from '@/components/protected-page';
import { cn } from '@/lib/utils';

const LINKS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard, adminOnly: false },
  { href: '/dashboard/products', label: 'Products', icon: Package, adminOnly: false },
  { href: '/dashboard/orders', label: 'Orders', icon: ShoppingCart, adminOnly: false },
  { href: '/dashboard/reviews', label: 'Reviews', icon: MessageSquare, adminOnly: false },
  { href: '/dashboard/categories', label: 'Categories', icon: Tags, adminOnly: true },
  { href: '/dashboard/vendors', label: 'Vendors', icon: Store, adminOnly: true },
  { href: '/dashboard/users', label: 'Users', icon: Users, adminOnly: true },
];

function isActive(pathname: string, href: string): boolean {
  return href === '/dashboard' ? pathname === href : pathname.startsWith(href);
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const links = LINKS.filter((link) => !link.adminOnly || isAdmin);

  return (
    <ProtectedPage
      title="Sign in to open the dashboard"
      description="The dashboard is available to marketplace staff and verified sellers."
      role="staff"
    >
      <div className="container-page py-8 sm:py-10">
        <div className="grid gap-6 lg:grid-cols-[15rem_1fr] lg:items-start">
          <aside className="hidden lg:sticky lg:top-20 lg:block">
            <nav aria-label="Dashboard" className="rounded-xl border border-border bg-card p-2">
              {links.map((link) => {
                const active = isActive(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-semibold transition-colors',
                      active
                        ? 'bg-primary-soft text-primary'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    <link.icon className="size-4" aria-hidden />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
            <p className="mt-3 px-2 text-xs leading-5 text-muted-foreground">
              Signed in as {profile?.role === 'admin' ? 'administrator' : 'seller'}.
            </p>
          </aside>

          <nav aria-label="Dashboard sections" className="lg:hidden">
            <ul className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {links.map((link) => {
                const active = isActive(pathname, link.href);
                return (
                  <li key={link.href} className="shrink-0">
                    <Link
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold',
                        active
                          ? 'border-primary bg-primary-soft text-primary'
                          : 'border-border bg-card text-muted-foreground',
                      )}
                    >
                      <link.icon className="size-4" aria-hidden />
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </ProtectedPage>
  );
}
