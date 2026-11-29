'use client';

import { useGetMyVendor } from '@ecomerece/frontend';
import { BadgeCheck, Mail, MapPin, Phone, Store } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';
import { PageContainer, PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { Badge } from '@/components/ui/badge';
import { buttonClassName } from '@/components/ui/button';
import { formatMoney, formatNumber, initials } from '@/lib/utils';

export function VendorAccountView() {
  const { profile } = useAuth();

  if (profile?.role !== 'vendor') {
    return (
      <PageContainer>
        <PageHeader eyebrow="Seller" title="Your store" />
        <div className="mt-8 max-w-xl rounded-2xl border border-border bg-card p-6">
          <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary">
            <Store className="size-5" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-extrabold tracking-tight">
            You do not have a seller account yet
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Seller onboarding is handled by our marketplace team. Once your application is approved,
            your store tools appear here and in the dashboard.
          </p>
          <Link
            href="/products"
            className={buttonClassName({ variant: 'outline', className: 'mt-5' })}
          >
            Keep shopping
          </Link>
        </div>
      </PageContainer>
    );
  }

  return <MyVendorPanel />;
}

function MyVendorPanel() {
  const query = useGetMyVendor();
  const vendor = query.data;

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Seller"
        title="Your store"
        description="How your store appears to buyers, plus the metrics our pipeline has recorded."
        actions={
          <Link href="/dashboard/products" className={buttonClassName({ size: 'sm' })}>
            Manage products
          </Link>
        }
      />

      <div className="mt-8">
        <QueryState
          isLoading={query.isLoading}
          error={query.error}
          isEmpty={!vendor}
          emptyTitle="No store found"
          emptyMessage="Your vendor record is not available yet."
          onRetry={() => void query.refetch()}
        >
          {vendor ? (
            <div className="space-y-6">
              <section className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="relative h-32 bg-gradient-to-r from-primary/25 via-primary-soft to-accent/25">
                  {vendor.images.banner ? (
                    <Image
                      src={vendor.images.banner}
                      alt=""
                      fill
                      sizes="100vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="px-6 pb-6">
                  <div className="-mt-9 flex items-end gap-4">
                    <span className="relative grid size-18 shrink-0 place-items-center overflow-hidden rounded-2xl border-4 border-card bg-primary-soft text-lg font-extrabold text-primary">
                      {vendor.images.logo ? (
                        <Image
                          src={vendor.images.logo}
                          alt=""
                          fill
                          sizes="72px"
                          className="object-cover"
                        />
                      ) : (
                        initials(vendor.title)
                      )}
                    </span>
                    <div className="pb-1">
                      <h2 className="text-xl font-extrabold tracking-tight">{vendor.title}</h2>
                      <p className="text-sm text-muted-foreground">@{vendor.slug}</p>
                    </div>
                    <div className="ml-auto pb-1">
                      {vendor.verification.isVerified ? (
                        <Badge tone="success">
                          <BadgeCheck className="size-3" aria-hidden /> Verified
                        </Badge>
                      ) : (
                        <Badge tone="warning">Pending verification</Badge>
                      )}
                    </div>
                  </div>
                  <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">
                    {vendor.description}
                  </p>
                </div>
              </section>

              <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Metric label="Revenue" value={formatMoney(vendor.stats?.revenue)} />
                <Metric label="Purchases" value={formatNumber(vendor.stats?.purchases)} />
                <Metric label="Units sold" value={formatNumber(vendor.stats?.quantity)} />
                <Metric label="Views" value={formatNumber(vendor.stats?.views)} />
              </section>

              <section className="rounded-2xl border border-border bg-card p-6">
                <h2 className="text-lg font-extrabold tracking-tight">Contact details</h2>
                <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <li className="inline-flex items-center gap-2">
                    <Mail className="size-4 text-muted-foreground" aria-hidden />
                    {vendor.contact.email}
                  </li>
                  <li className="inline-flex items-center gap-2">
                    <Phone className="size-4 text-muted-foreground" aria-hidden />
                    {vendor.contact.phone}
                  </li>
                  <li className="inline-flex items-start gap-2 sm:col-span-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                    {vendor.contact.address.streetAddress}, {vendor.contact.address.city},{' '}
                    {vendor.contact.address.state} {vendor.contact.address.postalCode},{' '}
                    {vendor.contact.address.country}
                  </li>
                </ul>
              </section>
            </div>
          ) : (
            <span />
          )}
        </QueryState>
      </div>
    </PageContainer>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-extrabold tracking-tight">{value}</p>
    </div>
  );
}
