'use client';

import { useGetPaginatedCategories } from '@ecomerece/frontend';
import { ArrowRight, ImageIcon, Search } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { CursorPager } from '@/components/cursor-pager';
import { PageContainer, PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCursorPagination } from '@/lib/use-cursor-pagination';

export function CategoriesView() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const pager = useCursorPagination(24);

  const query = useGetPaginatedCategories({
    limit: pager.limit,
    cursor: pager.cursor,
    search: search || undefined,
  });

  const categories = query.data?.data ?? [];
  const meta = query.data?.meta;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pager.reset();
    setSearch(searchInput.trim());
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Browse"
        title="Categories"
        description="Find the right aisle. Every category is stocked by independent sellers."
      />

      <form onSubmit={submit} className="mt-6 flex max-w-xl gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search categories"
            aria-label="Search categories"
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      <div className="mt-8">
        <QueryState
          isLoading={query.isLoading}
          error={query.error}
          isEmpty={categories.length === 0}
          emptyTitle="No categories found"
          emptyMessage="Try a different search term."
          onRetry={() => void query.refetch()}
        >
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/categories/${category.id}`}
                  className="group flex h-full items-center gap-4 rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-md"
                >
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span className="grid h-full place-items-center text-muted-foreground">
                        <ImageIcon className="size-5" aria-hidden />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{category.title}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {category.idBlocked ? 'Currently unavailable' : 'Browse products'}
                    </span>
                  </span>
                  <ArrowRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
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
    </PageContainer>
  );
}
