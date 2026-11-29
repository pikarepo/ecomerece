'use client';

import { useGetPaginatedProducts, useGetVendorById } from '@ecomerece/frontend';
import { ArrowLeft, BadgeCheck, MapPin, Package } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CursorPager } from '@/components/cursor-pager';
import { PageContainer } from '@/components/page-header';
import { ProductCard } from '@/components/product-card';
import { QueryState } from '@/components/query-state';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { initials } from '@/lib/utils';
import { useCursorPagination } from '@/lib/use-cursor-pagination';

export function VendorView() {
  const params = useParams<{ id: string }>();
  const vendorId = params.id;
  const pager = useCursorPagination(12);

  const vendorQuery = useGetVendorById(vendorId);
  const productsQuery = useGetPaginatedProducts({
    vendorId,
    limit: pager.limit,
    cursor: pager.cursor,
  });

  const vendor = vendorQuery.data;
  const products = productsQuery.data?.data ?? [];
  const meta = productsQuery.data?.meta;

  if (vendorQuery.isLoading) {
    return (
      <PageContainer>
        <Skeleton className="h-40 w-full rounded-2xl" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-64 w-full" />
          ))}
        </div>
      </PageContainer>
    );
  }

  if (vendorQuery.error || !vendor) {
    return (
      <PageContainer>
        <QueryState
          isLoading={false}
          error={vendorQuery.error ?? new Error('This vendor could not be found.')}
          onRetry={() => void vendorQuery.refetch()}
        >
          <span />
        </QueryState>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Link
        href="/vendors"
        className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden /> All vendors
      </Link>

      <section className="mt-5 overflow-hidden rounded-2xl border border-border bg-card">
        <div className="relative h-32 bg-gradient-to-r from-primary/25 via-primary-soft to-accent/25 sm:h-40">
          {vendor.images.banner ? (
            <Image
              src={vendor.images.banner}
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
              priority
            />
          ) : null}
        </div>
        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <span className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl border-4 border-card bg-gradient-to-br from-primary/20 to-accent/20 text-xl font-extrabold text-primary">
                {vendor.images.logo ? (
                  <Image
                    src={vendor.images.logo}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                ) : (
                  initials(vendor.title)
                )}
              </span>
              <div className="pb-1">
                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {vendor.title}
                </h1>
                <p className="text-sm text-muted-foreground">@{vendor.slug}</p>
              </div>
            </div>
            {vendor.verification.isVerified ? (
              <Badge tone="success" className="w-fit">
                <BadgeCheck className="size-3.5" aria-hidden /> Verified seller
              </Badge>
            ) : (
              <Badge tone="outline" className="w-fit">
                Not verified
              </Badge>
            )}
          </div>

          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">
            {vendor.description}
          </p>

          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5" aria-hidden /> Ships from the seller&apos;s own warehouse.
          </p>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="vendor-products">
        <div className="flex items-center justify-between gap-3">
          <h2 id="vendor-products" className="text-xl font-extrabold tracking-tight">
            Products from this seller
          </h2>
          <p className="text-sm text-muted-foreground">
            {productsQuery.data ? `${products.length} on this page` : ''}
          </p>
        </div>

        <div className="mt-5">
          <QueryState
            isLoading={productsQuery.isLoading}
            error={productsQuery.error}
            isEmpty={products.length === 0}
            emptyTitle="No products listed"
            emptyMessage="This seller has not published anything yet."
            onRetry={() => void productsQuery.refetch()}
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </QueryState>
        </div>

        <CursorPager
          hasNext={Boolean(meta?.hasMore)}
          hasPrevious={pager.hasPrevious}
          isFetching={productsQuery.isFetching}
          onNext={() => pager.next(meta?.nextCursor)}
          onPrevious={pager.previous}
          onReset={pager.reset}
        />
      </section>

      {products.length === 0 && !productsQuery.isLoading ? (
        <p className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground">
          <Package className="size-4" aria-hidden /> Browse the full catalogue while you wait.
        </p>
      ) : null}
    </PageContainer>
  );
}
