'use client';

import {
  productVariantService,
  useCheckoutCart,
  useGetMyAddresses,
  useGetMyCart,
} from '@ecomerece/frontend';
import { useQueries } from '@tanstack/react-query';
import { ArrowRight, MapPin, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { useToast } from '@/components/toast-provider';
import { Badge } from '@/components/ui/badge';
import { Button, buttonClassName } from '@/components/ui/button';
import { Select } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { PageContainer, PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { formatMoney } from '@/lib/utils';
import { CartLine } from './cart-line';

export function CartView() {
  const cartQuery = useGetMyCart();
  const addressesQuery = useGetMyAddresses();
  const checkout = useCheckoutCart();
  const toast = useToast();
  const router = useRouter();

  const [addressId, setAddressId] = useState('');
  // Same key across retries so a failed attempt cannot create two orders.
  const idempotentKey = useRef(crypto.randomUUID());

  const cart = cartQuery.data;
  const items = cart?.items ?? [];

  // Same cache entries the rows use, so this adds no extra requests.
  const variantQueries = useQueries({
    queries: items.map((item) => ({
      queryKey: ['product-variants', 'one', item.variantId],
      queryFn: () => productVariantService.getVariantById(item.variantId),
      staleTime: 60_000,
    })),
  });

  const total = variantQueries.reduce((sum, query, index) => {
    const variant = query.data;
    const quantity = items[index]?.quantity ?? 0;
    if (!variant) return sum;
    const unit =
      variant.discountedPrice > 0 && variant.discountedPrice < variant.price
        ? variant.discountedPrice
        : variant.price;
    return sum + unit * quantity;
  }, 0);
  const totalReady = variantQueries.every((query) => query.data !== undefined);

  const addresses = addressesQuery.data ?? [];
  const chosenAddress =
    addressId || addresses.find((address) => address.defaultDate)?.id || addresses[0]?.id || '';

  if (cartQuery.isLoading) {
    return (
      <PageContainer>
        <Skeleton className="h-10 w-56" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </PageContainer>
    );
  }

  function submitCheckout() {
    if (!chosenAddress) return;
    checkout.mutate(
      {
        idempotentKey: idempotentKey.current,
        addressId: chosenAddress,
        waitingTime: new Date(),
        cartItemIds: items.map((item) => item.id),
      },
      {
        onSuccess: () => {
          toast({
            tone: 'success',
            title: 'Order placed',
            description: 'You can track it in your account.',
          });
          router.push('/account/orders');
        },
        onError: (error) =>
          toast({
            tone: 'error',
            title: 'Checkout failed',
            description: error instanceof Error ? error.message : 'Please try again.',
          }),
      },
    );
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Checkout"
        title="Your cart"
        description="Review the items you picked. Stock is reserved when the order is created."
      />

      <QueryState
        isLoading={false}
        error={cartQuery.error}
        isEmpty={items.length === 0}
        emptyTitle="Your cart is empty"
        emptyMessage="Browse the catalogue and add something you like."
        onRetry={() => void cartQuery.refetch()}
      >
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
          <div>
            <ul className="space-y-3">
              {items.map((item) => (
                <CartLine key={item.id} line={item} />
              ))}
            </ul>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              Continue shopping <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          <aside className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-extrabold tracking-tight">Order summary</h2>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Items</span>
                <span className="font-semibold">{items.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span className="font-semibold">Calculated at checkout</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base">
                <span className="font-semibold">Total</span>
                <span className="font-extrabold">{totalReady ? formatMoney(total) : '—'}</span>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="address" className="text-sm font-semibold">
                  Delivery address
                </label>
                <Link
                  href="/account/addresses"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Manage
                </Link>
              </div>

              {addresses.length > 0 ? (
                <Select
                  id="address"
                  value={chosenAddress}
                  onChange={(event) => setAddressId(event.target.value)}
                  className="mt-2"
                >
                  {addresses.map((address) => (
                    <option key={address.id} value={address.id}>
                      {address.streetAddress}, {address.city}
                    </option>
                  ))}
                </Select>
              ) : (
                <div className="mt-2 rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
                  <p className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                    <MapPin className="size-4" aria-hidden /> No address yet
                  </p>
                  <p className="mt-1">Add a delivery address before placing an order.</p>
                  <Link
                    href="/account/addresses"
                    className={buttonClassName({
                      variant: 'outline',
                      size: 'sm',
                      className: 'mt-3 w-full',
                    })}
                  >
                    Add address
                  </Link>
                </div>
              )}
            </div>

            <Button
              size="lg"
              className="mt-5 w-full"
              onClick={submitCheckout}
              disabled={!chosenAddress || checkout.isPending || items.length === 0}
            >
              <ShoppingBag aria-hidden />
              {checkout.isPending ? 'Placing order…' : 'Place order'}
            </Button>

            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              The final total is confirmed by our server when the order is created.
            </p>
          </aside>
        </div>
      </QueryState>

      {items.length > 0 ? (
        <div className="mt-6">
          <Badge tone="outline">
            <ShoppingBag className="size-3" aria-hidden /> Checkout is all-or-nothing: if one item
            cannot be reserved, no order is created.
          </Badge>
        </div>
      ) : null}
    </PageContainer>
  );
}
