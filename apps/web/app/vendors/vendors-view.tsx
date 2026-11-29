'use client';

import { useGetPaginatedVendors } from '@ecomerece/frontend';
import { ArrowRight, BadgeCheck, Search, Store } from 'lucide-react';
import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { CursorPager } from '@/components/cursor-pager';
import { PageContainer, PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatNumber, initials } from '@/lib/utils';
import { useCursorPagination } from '@/lib/use-cursor-pagination';

export function VendorsView() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const pager = useCursorPagination(24);

  const query = useGetPaginatedVendors({
    limit: pager.limit,
    cursor: pager.cursor,
    search: search || undefined,
  });

  const vendors = query.data?.data ?? [];
  const meta = query.data?.meta;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pager.reset();
    setSearch(searchInput.trim());
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Sellers"
        title="Vendors"
        description="Every store is run by an independent seller. Verified vendors have completed our onboarding checks."
      />

      <form onSubmit={submit} className="mt-6 flex max-w-xl gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search vendors"
            aria-label="Search vendors"
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      <div className="mt-8">
        <QueryState
          isLoading={query.isLoading}
          error={query.error}
          isEmpty={vendors.length === 0}
          emptyTitle="No vendors found"
          emptyMessage="Try a different name, or browse the full catalogue instead."
          onRetry={() => void query.refetch()}
        >
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vendors.map((vendor) => (
              <li key={vendor.id}>
                <Link
                  href={`/vendors/${vendor.id}`}
                  className="group flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 text-sm font-extrabold text-primary">
                      {vendor.images?.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={vendor.images.logo}
                          alt=""
                          className="size-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        initials(vendor.title)
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-bold">{vendor.title}</h2>
                      <p className="mt-0.5 text-xs text-muted-foreground">@{vendor.slug}</p>
                    </div>
                    <ArrowRight
                      className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {vendor.verification?.isVerified ? (
                      <Badge tone="success">
                        <BadgeCheck className="size-3" aria-hidden /> Verified
                      </Badge>
                    ) : (
                      <Badge tone="outline">Not verified</Badge>
                    )}
                    {vendor.stats?.purchases ? (
                      <Badge tone="secondary">{formatNumber(vendor.stats.purchases)} sales</Badge>
                    ) : null}
                  </div>

                  <p className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    <Store className="size-4" aria-hidden /> Visit store
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </QueryState>
      </div>

      <CursorPager
        hasNext={Boolean(meta?.hasMore)}
        hasPrevious={pager.hasPrevious}
        isFetching={query.isFetching}
        onNext={() => pager.next(meta?.nextCursor)}
        onPrevious={pager.previous}
        onReset={pager.reset}
      />
    </PageContainer>
  );
}
