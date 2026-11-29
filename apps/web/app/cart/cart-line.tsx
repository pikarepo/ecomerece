'use client';

import { useGetVariantById } from '@ecomerece/frontend';
import type { CartLineResponseReadModel } from '@ecomerece/shared';
import { Package } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { formatMoney } from '@/lib/utils';

export function CartLine({ line }: { line: CartLineResponseReadModel }) {
  const variantQuery = useGetVariantById(line.variantId);
  const variant = variantQuery.data;
  const unit = variant
    ? variant.discountedPrice > 0 && variant.discountedPrice < variant.price
      ? variant.discountedPrice
      : variant.price
    : 0;

  if (variantQuery.isLoading) {
    return <Skeleton className="h-20 w-full" />;
  }

  return (
    <li className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
      <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-surface-muted text-muted-foreground">
        <Package className="size-5" aria-hidden />
      </span>

      <div className="min-w-0 flex-1">
        {variant ? (
          <Link
            href={`/products/${variant.productId}`}
            className="font-semibold hover:text-primary hover:underline"
          >
            {variant.title}
          </Link>
        ) : (
          <span className="font-semibold">Unavailable item</span>
        )}
        <p className="mt-0.5 text-sm text-muted-foreground">
          {variantQuery.error
            ? 'This item is no longer available.'
            : `Quantity ${line.quantity}${variant ? ` · ${formatMoney(unit)} each` : ''}`}
        </p>
      </div>

      {variant ? (
        <p className="shrink-0 text-right font-bold">{formatMoney(unit * line.quantity)}</p>
      ) : null}
    </li>
  );
}
