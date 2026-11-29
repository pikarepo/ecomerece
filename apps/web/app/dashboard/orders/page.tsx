'use client';

import {
  useGetAdminPaginatedOrders,
  useGetVendorPaginatedOrders,
  useVendorOrderCommand,
} from '@ecomerece/frontend';
import { useAuth } from '@/components/auth-provider';
import { CursorPager } from '@/components/cursor-pager';
import { PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { useToast } from '@/components/toast-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, formatMoney } from '@/lib/utils';
import { statusTone, titleCase } from '@/lib/status';
import { useCursorPagination } from '@/lib/use-cursor-pagination';

export default function DashboardOrdersPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';

  return (
    <>
      <PageHeader
        eyebrow="Fulfilment"
        title={isAdmin ? 'All orders' : 'Your orders'}
        description={
          isAdmin
            ? 'Confirm and complete orders on behalf of buyers and sellers.'
            : 'Orders that contain at least one of your products.'
        }
      />
      <div className="mt-6">{isAdmin ? <AdminOrders /> : <VendorOrders />}</div>
    </>
  );
}

function AdminOrders() {
  const pager = useCursorPagination(20);
  const query = useGetAdminPaginatedOrders({
    limit: pager.limit,
    direction: 'next',
    cursor: pager.cursor,
  });

  const orders = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <>
      <QueryState
        isLoading={query.isLoading}
        error={query.error}
        isEmpty={orders.length === 0}
        emptyTitle="No orders"
        emptyMessage="Orders appear here once buyers check out."
        onRetry={() => void query.refetch()}
      >
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[42rem] text-left text-sm">
            <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Order</th>
                <th className="px-4 py-3 font-semibold">Buyer</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Placed</th>
                <th className="px-4 py-3 font-semibold">State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => (
                <tr key={order.id} className="bg-card">
                  <td className="px-4 py-3 font-semibold">#{order.id.slice(-6).toUpperCase()}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {order.buyerId.slice(-8)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatMoney(order.totalPrice)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-3">
                    {order.deleted.deleted ? (
                      <Badge tone="destructive">Deleted</Badge>
                    ) : (
                      <Badge tone="outline">Active</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </QueryState>

      <CursorPager
        hasNext={Boolean(meta?.hasMore)}
        hasPrevious={pager.hasPrevious}
        isFetching={query.isFetching}
        onNext={() => pager.next(meta?.nextCursor)}
        onPrevious={pager.previous}
        onReset={pager.reset}
      />
    </>
  );
}

function VendorOrders() {
  const pager = useCursorPagination(20);
  const query = useGetVendorPaginatedOrders({
    limit: pager.limit,
    direction: 'next',
    cursor: pager.cursor,
  });
  const confirm = useVendorOrderCommand('confirm');
  const complete = useVendorOrderCommand('complete');
  const toast = useToast();

  const orders = query.data?.data ?? [];
  const meta = query.data?.meta;

  function run(command: 'confirm' | 'complete', id: string) {
    const mutation = command === 'confirm' ? confirm : complete;
    mutation.mutate(id, {
      onSuccess: () => toast({ tone: 'success', title: `Order ${command}ed` }),
      onError: (error) =>
        toast({
          tone: 'error',
          title: 'Could not update the order',
          description: error instanceof Error ? error.message : 'Please try again.',
        }),
    });
  }

  return (
    <>
      <QueryState
        isLoading={query.isLoading}
        error={query.error}
        isEmpty={orders.length === 0}
        emptyTitle="No orders"
        emptyMessage="Orders that include your products will show up here."
        onRetry={() => void query.refetch()}
      >
        <ul className="space-y-3">
          {orders.map((order) => (
            <li
              key={order.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">#{order.id.slice(-6).toUpperCase()}</p>
                  <Badge tone={statusTone(order.status)}>{titleCase(order.status)}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatDate(order.createdAt)} · {titleCase(order.orderType)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {order.status === 'pending' ? (
                  <Button
                    size="sm"
                    onClick={() => run('confirm', order.id)}
                    disabled={confirm.isPending}
                  >
                    Confirm
                  </Button>
                ) : null}
                {order.status === 'confirmed' ? (
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => run('complete', order.id)}
                    disabled={complete.isPending}
                  >
                    Complete
                  </Button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </QueryState>

      <CursorPager
        hasNext={Boolean(meta?.hasMore)}
        hasPrevious={pager.hasPrevious}
        isFetching={query.isFetching}
        onNext={() => pager.next(meta?.nextCursor)}
        onPrevious={pager.previous}
        onReset={pager.reset}
      />
    </>
  );
}
