import type { ProductResponseReadModel } from '@ecomerece/shared';
import { Package, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { cn, formatMoney, productImage } from '@/lib/utils';

export function ProductCard({
  product,
  className,
}: {
  product: ProductResponseReadModel;
  className?: string;
}) {
  const image = productImage(product.image.images);
  const hasDiscount =
    product.minDiscountedPrice > 0 && product.minDiscountedPrice < product.minPrice;
  const price = hasDiscount ? product.minDiscountedPrice : product.minPrice;

  return (
    <Link
      href={`/products/${product.id}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
        {image ? (
          <Image
            src={image}
            alt={product.image.images.find((item) => item.url === image)?.alt || product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-muted-foreground">
            <Package className="size-8" aria-hidden />
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {!product.inStock ? (
            <Badge tone="secondary">Out of stock</Badge>
          ) : hasDiscount ? (
            <Badge tone="destructive">Sale</Badge>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {product.vendorTitle}
        </p>
        <h3 className="line-clamp-2 text-sm font-bold leading-5">{product.title}</h3>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            <p className="text-base font-extrabold tracking-tight">
              {product.maxPrice > product.minPrice ? (
                <span className="mr-1 text-xs font-semibold text-muted-foreground">From</span>
              ) : null}
              {formatMoney(price)}
            </p>
            {hasDiscount ? (
              <p className="text-xs text-muted-foreground line-through">
                {formatMoney(product.minPrice)}
              </p>
            ) : null}
          </div>
          {product.totalReviews > 0 ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
              <Star className="size-3.5 fill-warning text-warning" aria-hidden />
              {product.averageRating.toFixed(1)}
              <span className="font-normal">({product.totalReviews})</span>
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
