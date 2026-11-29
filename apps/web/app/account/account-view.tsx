'use client';

import { LayoutDashboard, LogOut, MapPin, Package, Store } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';
import { PageContainer, PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, initials } from '@/lib/utils';
import { titleCase } from '@/lib/status';

const roleTone = {
  admin: 'accent',
  vendor: 'success',
  customer: 'secondary',
} as const;

export function AccountView() {
  const { profile, signOut } = useAuth();

  const links = [
    {
      href: '/account/orders',
      title: 'Orders',
      description: 'Track deliveries and review past purchases.',
      icon: Package,
    },
    {
      href: '/account/addresses',
      title: 'Addresses',
      description: 'Keep delivery addresses ready for checkout.',
      icon: MapPin,
    },
    ...(profile?.role === 'vendor'
      ? [
          {
            href: '/account/vendor',
            title: 'Your store',
            description: 'Store details, verification and sales settings.',
            icon: Store,
          },
        ]
      : []),
    ...(profile?.role === 'admin' || profile?.role === 'vendor'
      ? [
          {
            href: '/dashboard',
            title: 'Dashboard',
            description: 'Manage products, orders and marketplace activity.',
            icon: LayoutDashboard,
          },
        ]
      : []),
  ];

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Account"
        title="Your profile"
        description="This is what sellers and our support team see when they look up your account."
        actions={
          <Button variant="outline" onClick={() => void signOut()}>
            <LogOut aria-hidden /> Sign out
          </Button>
        }
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[22rem_1fr] lg:items-start">
        <section className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-4">
            <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary-soft text-lg font-extrabold text-primary">
              {profile?.image ? (
                <Image src={profile.image} alt="" fill sizes="64px" className="object-cover" />
              ) : (
                initials(profile?.fullName)
              )}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-extrabold tracking-tight">
                {profile?.fullName || 'Your account'}
              </h2>
              <p className="truncate text-sm text-muted-foreground">{profile?.email ?? '—'}</p>
              <Badge tone={roleTone[profile?.role ?? 'customer']} className="mt-1.5">
                {titleCase(profile?.role)}
              </Badge>
            </div>
          </div>

          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Member since</dt>
              <dd className="font-semibold">{formatDate(profile?.createdAt)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Last sign-in</dt>
              <dd className="font-semibold">{formatDate(profile?.lastLogin)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Account status</dt>
              <dd>
                {profile?.isBlocked || profile?.isBanned || profile?.isDeleted ? (
                  <Badge tone="destructive">Restricted</Badge>
                ) : (
                  <Badge tone="success">Active</Badge>
                )}
              </dd>
            </div>
          </dl>
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
            >
              <span className="grid size-10 place-items-center rounded-lg bg-primary-soft text-primary">
                <link.icon className="size-5" aria-hidden />
              </span>
              <h2 className="mt-4 font-bold">{link.title}</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{link.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </PageContainer>
  );
}
