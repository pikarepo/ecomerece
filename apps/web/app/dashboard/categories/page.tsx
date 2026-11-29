'use client';

import { useGetAdminCategoriesInfinite } from '@ecomerece/frontend';
import { ImageIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { ProtectedPage } from '@/components/protected-page';
import { PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

export default function DashboardCategoriesPage() {
  return (
    <ProtectedPage
      role="admin"
      title="Administrator access required"
      description="Categories are managed by marketplace administrators."
    >
      <CategoriesPanel />
    </ProtectedPage>
  );
}

function CategoriesPanel() {
  const query = useGetAdminCategoriesInfinite({ limit: 50 });
  const categories = query.data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Categories"
        description="Every category, including hidden and blocked ones."
      />

      <div className="mt-6">
        <QueryState
          isLoading={query.isLoading}
          error={query.error}
          isEmpty={categories.length === 0}
          emptyTitle="No categories"
          emptyMessage="Create a category to start organising products."
          onRetry={() => void query.refetch()}
        >
          <ul className="grid gap-3 sm:grid-cols-2">
            {categories.map((category) => (
              <li
                key={category.id}
                className="flex items-center gap-4 rounded-xl border border-border bg-card p-4"
              >
                <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-surface-muted text-muted-foreground">
                  {category.image ? (
                    <Image src={category.image} alt="" fill sizes="48px" className="object-cover" />
                  ) : (
                    <ImageIcon className="size-4" aria-hidden />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/categories/${category.id}`}
                    className="truncate font-semibold hover:text-primary hover:underline"
                  >
                    {category.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Created {formatDate(category.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {category.idBlocked ? <Badge tone="destructive">Blocked</Badge> : null}
                  {category.isDeleted ? <Badge tone="outline">Deleted</Badge> : null}
                  {!category.idBlocked && !category.isDeleted ? (
                    <Badge tone="success">Live</Badge>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </QueryState>

        {query.hasNextPage ? (
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => void query.fetchNextPage()}
            disabled={query.isFetchingNextPage}
          >
            {query.isFetchingNextPage ? 'Loading…' : 'Load more'}
          </Button>
        ) : null}
      </div>
    </>
  );
}
