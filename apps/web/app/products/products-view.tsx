'use client';

import { useGetPaginatedCategories, useGetPaginatedProducts } from '@ecomerece/frontend';
import type { ProductPublicSort } from '@ecomerece/shared';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { CursorPager } from '@/components/cursor-pager';
import { PageContainer, PageHeader } from '@/components/page-header';
import { ProductCard } from '@/components/product-card';
import { QueryState } from '@/components/query-state';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { useCursorPagination } from '@/lib/use-cursor-pagination';

const SORT_OPTIONS: { value: ProductPublicSort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'most_sold', label: 'Best selling' },
  { value: 'most_views', label: 'Most viewed' },
  { value: 'most_purchases', label: 'Most purchased' },
];

export function ProductsView() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') ?? '';

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState<ProductPublicSort>('newest');
  const [categoryId, setCategoryId] = useState('');
  const pager = useCursorPagination(12);

  const categoriesQuery = useGetPaginatedCategories({ limit: 50 });
  const productsQuery = useGetPaginatedProducts({
    search: search || undefined,
    categoryId: categoryId || undefined,
    sort,
    cursor: pager.cursor,
    limit: pager.limit,
  });

  const products = productsQuery.data?.data ?? [];
  const meta = productsQuery.data?.meta;

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pager.reset();
    setSearch(searchInput.trim());
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Catalogue"
        title="All products"
        description="Independent sellers, one checkout. Filter the catalogue and compare what is available right now."
      />

      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-border bg-card p-4 lg:flex-row lg:items-center">
        <form onSubmit={applySearch} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search products"
              aria-label="Search products"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>

        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor="category-filter">
            Filter by category
          </label>
          <Select
            id="category-filter"
            value={categoryId}
            onChange={(event) => {
              pager.reset();
              setCategoryId(event.target.value);
            }}
            className="sm:w-52"
          >
            <option value="">All categories</option>
            {(categoriesQuery.data?.data ?? []).map((category) => (
              <option key={category.id} value={category.id}>
                {category.title}
              </option>
            ))}
          </Select>

          <label className="sr-only" htmlFor="sort-filter">
            Sort products
          </label>
          <Select
            id="sort-filter"
            value={sort}
            onChange={(event) => {
              pager.reset();
              setSort(event.target.value as ProductPublicSort);
            }}
            className="sm:w-48"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
        <SlidersHorizontal className="size-4" aria-hidden />
        {productsQuery.data ? `${products.length} products on this page` : 'Loading catalogue…'}
      </p>

      <div className="mt-6">
        <QueryState
          isLoading={productsQuery.isLoading}
          error={productsQuery.error}
          isEmpty={products.length === 0}
          emptyTitle="No products match those filters"
          emptyMessage="Try clearing the search or choosing a different category."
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
