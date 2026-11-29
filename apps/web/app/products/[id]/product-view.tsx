'use client';

import {
  useAddCartItem,
  useGetProductById,
  useGetReviewsByProductId,
  useGetVariantsByProductId,
} from '@ecomerece/frontend';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Star,
  Store,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { PageContainer } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { useToast } from '@/components/toast-provider';
import { Badge } from '@/components/ui/badge';
import { Button, buttonClassName } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn, formatDate, formatMoney, productImage } from '@/lib/utils';

export function ProductView() {
  const params = useParams<{ id: string }>();
  const productId = params.id;
  const pathname = usePathname();
  const { signedIn } = useAuth();
  const toast = useToast();

  const productQuery = useGetProductById(productId);
  const variantsQuery = useGetVariantsByProductId(productId);
  const reviewsQuery = useGetReviewsByProductId(productId);
  const addToCart = useAddCartItem();

  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  const product = productQuery.data;
  const variants = useMemo(() => variantsQuery.data ?? [], [variantsQuery.data]);

  const activeVariant = useMemo(() => {
    return (
      variants.find((variant) => variant.id === selectedVariantId) ??
      variants.find((variant) => variant.active) ??
      variants[0]
    );
  }, [variants, selectedVariantId]);

  if (productQuery.isLoading) {
    return (
      <PageContainer>
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-square w-full" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-12 w-48" />
          </div>
        </div>
      </PageContainer>
    );
  }

  if (productQuery.error || !product) {
    return (
      <PageContainer>
        <QueryState
          isLoading={false}
          error={productQuery.error ?? new Error('This product could not be found.')}
          onRetry={() => void productQuery.refetch()}
        >
          <span />
        </QueryState>
      </PageContainer>
    );
  }

  const images = product.image.images;
  const chosenImage = images[activeImage] ?? images[0];
  const heroImage = chosenImage?.url ?? productImage(images);

  const unitPrice = activeVariant
    ? activeVariant.discountedPrice > 0 && activeVariant.discountedPrice < activeVariant.price
      ? activeVariant.discountedPrice
      : activeVariant.price
    : product.minDiscountedPrice > 0 && product.minDiscountedPrice < product.minPrice
      ? product.minDiscountedPrice
      : product.minPrice;

  const reviews = reviewsQuery.data ?? [];

  function addToBag() {
    if (!activeVariant) return;
    addToCart.mutate(
      { variantId: activeVariant.id, quantity },
      {
        onSuccess: () =>
          toast({ tone: 'success', title: 'Added to cart', description: product?.title }),
        onError: (error) =>
          toast({
            tone: 'error',
            title: 'Could not add to cart',
            description: error instanceof Error ? error.message : 'Please try again.',
          }),
      },
    );
  }

  return (
    <PageContainer>
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/products" className="inline-flex items-center gap-1 hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden /> Products
        </Link>
        <span aria-hidden>/</span>
        <span className="truncate">{product.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-surface-muted">
            {heroImage ? (
              <Image
                src={heroImage}
                alt={chosenImage?.alt || product.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="grid h-full place-items-center text-muted-foreground">
                <Package className="size-10" aria-hidden />
              </div>
            )}
            {!product.inStock ? (
              <div className="absolute left-4 top-4">
                <Badge tone="secondary">Out of stock</Badge>
              </div>
            ) : null}
          </div>

          {images.length > 1 ? (
            <ul className="mt-3 grid grid-cols-5 gap-2">
              {images.slice(0, 5).map((image, index) => (
                <li key={`${image.url}-${index}`}>
                  <button
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`Show image ${index + 1}`}
                    aria-pressed={activeImage === index}
                    className={cn(
                      'relative aspect-square w-full overflow-hidden rounded-lg border-2 transition-colors',
                      activeImage === index ? 'border-primary' : 'border-transparent',
                    )}
                  >
                    <Image
                      src={image.url}
                      alt={image.alt || `${product.title} preview ${index + 1}`}
                      fill
                      sizes="20vw"
                      className="object-cover"
                    />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="outline">{product.vendorTitle}</Badge>
            {product.inStock ? (
              <Badge tone="success">
                <Check className="size-3" aria-hidden /> In stock
              </Badge>
            ) : (
              <Badge tone="destructive">Unavailable</Badge>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            {product.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-1 font-semibold">
              <Star className="size-4 fill-warning text-warning" aria-hidden />
              {product.averageRating.toFixed(1)}
              <span className="font-normal text-muted-foreground">
                ({product.totalReviews} reviews)
              </span>
            </span>
            <Link
              href={`/vendors/${product.vendorId}`}
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              <Store className="size-4" aria-hidden /> Visit store
            </Link>
          </div>

          <div className="mt-5 flex items-end gap-3">
            <p className="text-3xl font-extrabold tracking-tight">{formatMoney(unitPrice)}</p>
            {activeVariant &&
            activeVariant.discountedPrice > 0 &&
            activeVariant.discountedPrice < activeVariant.price ? (
              <p className="pb-1 text-base text-muted-foreground line-through">
                {formatMoney(activeVariant.price)}
              </p>
            ) : null}
          </div>

          <p className="mt-5 whitespace-pre-line text-sm leading-7 text-muted-foreground">
            {product.description}
          </p>

          {variants.length > 0 ? (
            <fieldset className="mt-6">
              <legend className="text-sm font-semibold">Choose a variant</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {variants
                  .filter((variant) => variant.active)
                  .map((variant) => {
                    const selected = activeVariant?.id === variant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        aria-pressed={selected}
                        className={cn(
                          'min-h-11 rounded-lg border px-3 text-sm font-semibold transition-colors',
                          selected
                            ? 'border-primary bg-primary-soft text-primary'
                            : 'border-border bg-surface hover:bg-muted',
                        )}
                      >
                        {variant.title}
                        <span className="ml-2 font-normal text-muted-foreground">
                          {formatMoney(variant.price)}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </fieldset>
          ) : null}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex h-12 w-fit items-center rounded-lg border border-input bg-surface">
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                aria-label="Decrease quantity"
                className="grid size-11 place-items-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                disabled={quantity <= 1}
              >
                <Minus className="size-4" aria-hidden />
              </button>
              <span aria-live="polite" className="w-10 text-center text-sm font-bold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((current) => Math.min(20, current + 1))}
                aria-label="Increase quantity"
                className="grid size-11 place-items-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                disabled={quantity >= 20}
              >
                <Plus className="size-4" aria-hidden />
              </button>
            </div>

            {signedIn ? (
              <Button
                size="lg"
                onClick={addToBag}
                disabled={!activeVariant || !product.inStock || addToCart.isPending}
                className="flex-1"
              >
                <ShoppingBag aria-hidden />
                {addToCart.isPending ? 'Adding…' : 'Add to cart'}
              </Button>
            ) : (
              <Link
                href={`/auth?next=${encodeURIComponent(pathname)}`}
                className={buttonClassName({ size: 'lg', className: 'flex-1' })}
              >
                <ShoppingBag aria-hidden /> Sign in to buy
              </Link>
            )}
          </div>

          {product.disclaimer.isDisclaimer ? (
            <div className="mt-6 rounded-xl border border-warning/30 bg-warning/10 p-4">
              <p className="text-sm font-semibold">Please note</p>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                {product.disclaimer.disclaimers.map((disclaimer) => (
                  <li key={disclaimer.name}>{disclaimer.title}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {product.ingredient.isIngredients && product.ingredient.ingredients.length > 0 ? (
            <div className="mt-4">
              <h2 className="text-sm font-semibold">Ingredients</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {product.ingredient.ingredients.join(', ')}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <section className="mt-14 border-t border-border pt-8" aria-labelledby="reviews-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="reviews-heading" className="text-2xl font-extrabold tracking-tight">
            Reviews
          </h2>
          <p className="text-sm text-muted-foreground">Reviews come from verified purchases.</p>
        </div>

        <div className="mt-5">
          <QueryState
            isLoading={reviewsQuery.isLoading}
            error={reviewsQuery.error}
            isEmpty={reviews.length === 0}
            emptyTitle="No reviews yet"
            emptyMessage="Be the first to share your experience after your order arrives."
            onRetry={() => void reviewsQuery.refetch()}
            skeleton={
              <div className="grid gap-4 sm:grid-cols-2">
                {Array.from({ length: 2 }).map((_, index) => (
                  <Skeleton key={index} className="h-40 w-full" />
                ))}
              </div>
            }
          >
            <ul className="grid gap-4 sm:grid-cols-2">
              {reviews.map((review) => (
                <li key={review._id} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{review.authorName || 'Verified buyer'}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </p>
                    </div>
                    <span
                      className="inline-flex items-center gap-0.5"
                      aria-label={`${review.rating} out of 5`}
                    >
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          className={cn(
                            'size-3.5',
                            index < review.rating
                              ? 'fill-warning text-warning'
                              : 'text-muted-foreground/40',
                          )}
                          aria-hidden
                        />
                      ))}
                    </span>
                  </div>
                  <h3 className="mt-3 font-bold">{review.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{review.comment}</p>
                  {review.isVerifiedPurchase ? (
                    <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-success">
                      <BadgeCheck className="size-3.5" aria-hidden /> Verified purchase
                    </p>
                  ) : null}
                  {review.vendorReply ? (
                    <div className="mt-3 rounded-lg bg-surface-muted p-3">
                      <p className="text-xs font-semibold">Seller reply</p>
                      <p className="mt-1 text-sm text-muted-foreground">{review.vendorReply}</p>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </QueryState>
        </div>
      </section>
    </PageContainer>
  );
}
