'use client';

import { useGetMyOrders } from '@ecomerece/frontend';
import { MapPin, Package } from 'lucide-react';
import Link from 'next/link';
import { CursorPager } from '@/components/cursor-pager';
import { PageContainer, PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { Badge } from '@/components/ui/badge';
import { buttonClassName } from '@/components/ui/button';
import { formatDate, formatMoney } from '@/lib/utils';
import { useCursorPagination } from '@/lib/use-cursor-pagination';

export function OrdersView() {
  const pager = useCursorPagination(10);
  const query = useGetMyOrders({
    limit: pager.limit,
    direction: 'next',
    cursor: pager.cursor,
  });

  const orders = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Account"
        title="Your orders"
        description="Every order you have placed, newest first. Tracking appears once the seller dispatches."
      />

      <div className="mt-8">
        <QueryState
          isLoading={query.isLoading}
          error={query.error}
          isEmpty={orders.length === 0}
          emptyTitle="No orders yet"
          emptyMessage="When you place an order it will appear here with its delivery status."
          onRetry={() => void query.refetch()}
        >
          <ul className="space-y-3">
            {orders.map((order) => (
              <li
                key={order.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-muted text-muted-foreground">
                    <Package className="size-5" aria-hidden />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold">Order #{order.id.slice(-6).toUpperCase()}</p>
                      {order.deleted.deleted ? <Badge tone="destructive">Deleted</Badge> : null}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Placed {formatDate(order.createdAt)}
                    </p>
                    <p className="mt-1 inline-flex items-start gap-1 text-sm text-muted-foreground">
                      <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      <span>{order.address}</span>
                    </p>
                  </div>
                </div>

                <p className="text-right text-lg font-extrabold tracking-tight">
                  {formatMoney(order.totalPrice)}
                </p>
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

      <div className="mt-10 flex flex-col items-start justify-between gap-3 rounded-xl border border-border bg-surface-muted p-5 sm:flex-row sm:items-center">
        <p className="text-sm text-muted-foreground">
          Need something you bought before? The catalogue keeps your favourites in stock status.
        </p>
        <Link href="/products" className={buttonClassName({ variant: 'outline', size: 'sm' })}>
          Browse products
        </Link>
      </div>
    </PageContainer>
  );
}
