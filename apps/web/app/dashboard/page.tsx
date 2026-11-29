'use client';

import { useGetAdminPaginatedOrders, useGetVendorPaginatedOrders } from '@ecomerece/frontend';
import { ArrowRight, MessageSquare, Package, ShoppingCart, Store, Tags, Users } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';
import { PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { Badge } from '@/components/ui/badge';
import { buttonClassName } from '@/components/ui/button';
import { formatDate, formatMoney } from '@/lib/utils';
import { statusTone, titleCase } from '@/lib/status';

const adminLinks = [
  { href: '/dashboard/products', label: 'Products', icon: Package },
  { href: '/dashboard/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/dashboard/categories', label: 'Categories', icon: Tags },
  { href: '/dashboard/vendors', label: 'Vendors', icon: Store },
  { href: '/dashboard/users', label: 'Users', icon: Users },
  { href: '/dashboard/reviews', label: 'Reviews', icon: MessageSquare },
];

export default function DashboardPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';

  return (
    <>
      <PageHeader
        eyebrow="Dashboard"
        title={`Welcome back${profile?.fullName ? `, ${profile.fullName.split(' ')[0]}` : ''}`}
        description={
          isAdmin
            ? 'Marketplace health at a glance. Jump into any area to review or moderate.'
            : 'Your store at a glance. Keep an eye on orders and listings.'
        }
      />

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(isAdmin ? adminLinks : adminLinks.slice(0, 2)).map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-md"
          >
            <span className="grid size-10 place-items-center rounded-lg bg-primary-soft text-primary">
              <link.icon className="size-5" aria-hidden />
            </span>
            <span className="font-semibold">{link.label}</span>
            <ArrowRight
              className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-extrabold tracking-tight">Recent orders</h2>
        {isAdmin ? <AdminOrders /> : <VendorOrders />}
      </section>
    </>
  );
}

function AdminOrders() {
  const query = useGetAdminPaginatedOrders({ limit: 10, direction: 'next' });
  const orders = query.data?.data ?? [];

  return (
    <div className="mt-4">
      <QueryState
        isLoading={query.isLoading}
        error={query.error}
        isEmpty={orders.length === 0}
        emptyTitle="No orders yet"
        emptyMessage="Orders appear here as soon as buyers check out."
        onRetry={() => void query.refetch()}
      >
        <OrdersTable orders={orders} />
      </QueryState>
      <Link
        href="/dashboard/orders"
        className={buttonClassName({ variant: 'outline', size: 'sm', className: 'mt-4' })}
      >
        View all orders
      </Link>
    </div>
  );
}

function VendorOrders() {
  const query = useGetVendorPaginatedOrders({ limit: 10, direction: 'next' });
  const orders = query.data?.data ?? [];

  return (
    <div className="mt-4">
      <QueryState
        isLoading={query.isLoading}
        error={query.error}
        isEmpty={orders.length === 0}
        emptyTitle="No orders yet"
        emptyMessage="Orders that include your products will show up here."
        onRetry={() => void query.refetch()}
      >
        <ul className="space-y-2">
          {orders.map((order) => (
            <li
              key={order.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-4"
            >
              <div>
                <p className="font-semibold">#{order.id.slice(-6).toUpperCase()}</p>
                <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
              </div>
              <Badge tone={statusTone(order.status)}>{titleCase(order.status)}</Badge>
            </li>
          ))}
        </ul>
      </QueryState>
    </div>
  );
}

function OrdersTable({
  orders,
}: {
  orders: {
    id: string;
    buyerId: string;
    totalPrice: number;
    createdAt: Date;
  }[];
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-semibold">Order</th>
            <th className="px-4 py-3 font-semibold">Buyer</th>
            <th className="px-4 py-3 text-right font-semibold">Total</th>
            <th className="px-4 py-3 font-semibold">Placed</th>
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
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
