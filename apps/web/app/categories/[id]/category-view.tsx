'use client';

import { useGetCategoryById, useGetPaginatedProducts } from '@ecomerece/frontend';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CursorPager } from '@/components/cursor-pager';
import { PageContainer, PageHeader } from '@/components/page-header';
import { ProductCard } from '@/components/product-card';
import { QueryState } from '@/components/query-state';
import { Skeleton } from '@/components/ui/skeleton';
import { useCursorPagination } from '@/lib/use-cursor-pagination';

export function CategoryView() {
  const params = useParams<{ id: string }>();
  const categoryId = params.id;
  const pager = useCursorPagination(12);

  const categoryQuery = useGetCategoryById(categoryId);
  const productsQuery = useGetPaginatedProducts({
    categoryId,
    limit: pager.limit,
    cursor: pager.cursor,
  });

  const products = productsQuery.data?.data ?? [];
  const meta = productsQuery.data?.meta;

  return (
    <PageContainer>
      <Link
        href="/categories"
        className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden /> All categories
      </Link>

      {categoryQuery.isLoading ? (
        <div className="mt-6 space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-64" />
        </div>
      ) : (
        <div className="mt-6">
          <PageHeader
            eyebrow="Category"
            title={categoryQuery.data?.title ?? 'Category'}
            description="Products from every seller in this category."
          />
        </div>
      )}

      <div className="mt-8">
        <QueryState
          isLoading={productsQuery.isLoading}
          error={productsQuery.error}
          isEmpty={products.length === 0}
          emptyTitle="Nothing in this category yet"
          emptyMessage="Sellers have not listed products here. Try another category."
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
    </PageContainer>
  );
}
