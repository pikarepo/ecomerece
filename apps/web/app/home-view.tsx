'use client';

import { useGetHomeLayout, useGetPaginatedProducts } from '@ecomerece/frontend';
import { ArrowRight, BadgeCheck, PackageCheck, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { IconByName } from '@/components/icon-by-name';
import { ProductCard } from '@/components/product-card';
import { QueryState } from '@/components/query-state';
import { buttonClassName } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const fallbackSlide = {
  image: '',
  tag: 'Marketplace',
  title: 'Everyday essentials, from sellers you can trust',
  subhead: 'Browse a curated catalogue of independent vendors.',
  subtitle: 'Compare prices, read verified reviews and track every order in one place.',
  cta: 'Browse products',
};

const trustPoints = [
  {
    icon: Truck,
    title: 'Tracked delivery',
    detail: 'Follow every parcel from dispatch to doorstep.',
  },
  {
    icon: ShieldCheck,
    title: 'Protected checkout',
    detail: 'Payments are processed on our server.',
  },
  {
    icon: BadgeCheck,
    title: 'Verified sellers',
    detail: 'Vendors are reviewed before they go live.',
  },
];

export function HomeView() {
  const homeQuery = useGetHomeLayout();
  const productsQuery = useGetPaginatedProducts({ limit: 8, sort: 'newest' });

  const layout = homeQuery.data;
  const slide = layout?.slides?.[0] ?? fallbackSlide;
  const categories = layout?.categories ?? [];
  const features = layout?.features ?? [];
  const promo = layout?.promos?.[0];
  const products = productsQuery.data?.data ?? [];

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute inset-0 grid-dots opacity-60" aria-hidden />
        <div
          className="pointer-events-none absolute -right-30 -top-30 size-[26rem] rounded-full bg-primary/15 blur-3xl"
          aria-hidden
        />
        <div className="container-page relative grid gap-10 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
          <div className="animate-fade-up">
            <Badge tone="outline" className="gap-1.5 px-3 py-1">
              <Sparkles className="size-3.5 text-primary" aria-hidden />
              {slide.tag || 'Marketplace'}
            </Badge>

            <h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
              {slide.title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              {slide.subtitle || slide.subhead}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/products" className={buttonClassName({ size: 'lg' })}>
                {slide.cta || 'Browse products'} <ArrowRight aria-hidden />
              </Link>
              <Link href="/vendors" className={buttonClassName({ variant: 'outline', size: 'lg' })}>
                Meet the vendors
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-border pt-6">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Products
                </dt>
                <dd className="mt-1 text-lg font-extrabold">
                  {productsQuery.data ? `${products.length}+` : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Categories
                </dt>
                <dd className="mt-1 text-lg font-extrabold">{categories.length || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Delivery
                </dt>
                <dd className="mt-1 text-lg font-extrabold">Tracked</dd>
              </div>
            </dl>
          </div>

          <div className="relative animate-fade-up">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/15 via-surface to-accent/20 shadow-xl">
              {slide.image ? (
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full flex-col justify-between p-7">
                  <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <PackageCheck className="size-4" aria-hidden /> New this week
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[0, 1, 2].map((index) => (
                      <div
                        key={index}
                        className="aspect-square rounded-xl border border-white/40 bg-white/60 backdrop-blur-sm dark:border-white/10 dark:bg-white/5"
                      />
                    ))}
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">{slide.subhead}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 ? (
        <section className="container-page py-12" aria-labelledby="shop-by-category">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="shop-by-category" className="text-2xl font-extrabold tracking-tight">
                Shop by category
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Start with what you need, then narrow it down.
              </p>
            </div>
            <Link
              href="/categories"
              className="hidden shrink-0 text-sm font-semibold text-primary hover:underline sm:block"
            >
              All categories
            </Link>
          </div>

          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.slice(0, 6).map((category) => (
              <li key={category.id}>
                <Link
                  href={`/categories/${category.id}`}
                  className="group flex h-full flex-col items-center gap-3 rounded-xl border border-border bg-card p-4 text-center transition-colors hover:border-primary/40 hover:bg-primary-soft/40"
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary">
                    <IconByName name={category.icon} className="size-5" />
                  </span>
                  <span className="text-sm font-semibold leading-5">{category.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="container-page pb-12" aria-labelledby="new-arrivals">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="new-arrivals" className="text-2xl font-extrabold tracking-tight">
              New arrivals
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Fresh listings from across the marketplace.
            </p>
          </div>
          <Link
            href="/products"
            className="hidden shrink-0 text-sm font-semibold text-primary hover:underline sm:block"
          >
            View all
          </Link>
        </div>

        <div className="mt-6">
          <QueryState
            isLoading={productsQuery.isLoading}
            error={productsQuery.error}
            isEmpty={products.length === 0}
            emptyTitle="No products listed yet"
            emptyMessage="Sellers are still stocking their shelves. Check back shortly."
            onRetry={() => void productsQuery.refetch()}
            skeleton={
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="overflow-hidden rounded-xl border border-border">
                    <div className="aspect-[4/3] animate-pulse bg-muted" />
                    <div className="space-y-2 p-4">
                      <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                      <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </QueryState>
        </div>

        {products.length > 0 ? (
          <div className="mt-8 sm:hidden">
            <Link
              href="/products"
              className={buttonClassName({ variant: 'outline', className: 'w-full' })}
            >
              View all products
            </Link>
          </div>
        ) : null}
      </section>

      {promo ? (
        <section className="container-page pb-12">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-primary p-8 text-primary-foreground sm:p-10">
            <div
              className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-white/10 blur-2xl"
              aria-hidden
            />
            <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] opacity-80">
                  Featured
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {promo.title}
                </h2>
                <p className="mt-2 text-sm leading-6 opacity-90 sm:text-base">{promo.subtitle}</p>
              </div>
              <Link
                href={promo.link || '/products'}
                className={buttonClassName({
                  variant: 'secondary',
                  size: 'lg',
                  className: 'w-full lg:w-auto',
                })}
              >
                Explore the offer <ArrowRight aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {features.length > 0 ? (
        <section className="border-y border-border bg-surface-muted py-12">
          <div className="container-page">
            <h2 className="text-2xl font-extrabold tracking-tight">Why shop here</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.slice(0, 6).map((feature) => (
                <li key={feature.id} className="rounded-xl border border-border bg-card p-5">
                  <span className="grid size-10 place-items-center rounded-lg bg-primary-soft text-primary">
                    <IconByName name={feature.icon} className="size-5" />
                  </span>
                  <h3 className="mt-4 font-bold">{feature.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{feature.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : (
        <section className="border-y border-border bg-surface-muted py-12">
          <div className="container-page">
            <h2 className="text-2xl font-extrabold tracking-tight">Why shop here</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trustPoints.map((point) => (
                <li key={point.title} className="rounded-xl border border-border bg-card p-5">
                  <span className="grid size-10 place-items-center rounded-lg bg-primary-soft text-primary">
                    <point.icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-bold">{point.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{point.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
