'use client';

import {
  useGetAdminProductsInfinite,
  useGetMyProductsInfinite,
  useMakeMyProductPrivate,
  useMakeMyProductPublic,
} from '@ecomerece/frontend';
import type { ProductAdminResponseReadModel } from '@ecomerece/shared';
import { Eye, EyeOff, Package } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useAuth } from '@/components/auth-provider';
import { PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { useToast } from '@/components/toast-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatMoney, productImage } from '@/lib/utils';

export default function DashboardProductsPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title={isAdmin ? 'All products' : 'Your products'}
        description={
          isAdmin
            ? 'Every listing on the marketplace, including private and blocked items.'
            : 'Publish, hide or review the products your store sells.'
        }
      />
      <div className="mt-6">{isAdmin ? <AdminProducts /> : <MyProducts />}</div>
    </>
  );
}

function AdminProducts() {
  const query = useGetAdminProductsInfinite({ limit: 20 });
  const products = query.data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <>
      <QueryState
        isLoading={query.isLoading}
        error={query.error}
        isEmpty={products.length === 0}
        emptyTitle="No products"
        emptyMessage="No listings have been created yet."
        onRetry={() => void query.refetch()}
      >
        <ProductTable products={products} />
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
    </>
  );
}

function MyProducts() {
  const query = useGetMyProductsInfinite({ limit: 20 });
  const makePublic = useMakeMyProductPublic();
  const makePrivate = useMakeMyProductPrivate();
  const toast = useToast();

  const products = query.data?.pages.flatMap((page) => page.data) ?? [];

  function setVisibility(productId: string, next: 'public' | 'private') {
    const mutation = next === 'public' ? makePublic : makePrivate;
    mutation.mutate(
      { productId },
      {
        onSuccess: () =>
          toast({
            tone: 'success',
            title: next === 'public' ? 'Product published' : 'Product hidden',
          }),
        onError: (error) =>
          toast({
            tone: 'error',
            title: 'Could not update the product',
            description: error instanceof Error ? error.message : 'Please try again.',
          }),
      },
    );
  }

  return (
    <>
      <QueryState
        isLoading={query.isLoading}
        error={query.error}
        isEmpty={products.length === 0}
        emptyTitle="No products yet"
        emptyMessage="Create your first listing to start selling."
        onRetry={() => void query.refetch()}
      >
        <ProductTable
          products={products}
          renderAction={(product) => (
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setVisibility(product.id, product.appearance === 'public' ? 'private' : 'public')
              }
              disabled={makePublic.isPending || makePrivate.isPending}
            >
              {product.appearance === 'public' ? (
                <>
                  <EyeOff aria-hidden /> Hide
                </>
              ) : (
                <>
                  <Eye aria-hidden /> Publish
                </>
              )}
            </Button>
          )}
        />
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
    </>
  );
}

function ProductTable({
  products,
  renderAction,
}: {
  products: ProductAdminResponseReadModel[];
  renderAction?: (product: ProductAdminResponseReadModel) => ReactNode;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[44rem] text-left text-sm">
        <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-semibold">Product</th>
            <th className="px-4 py-3 font-semibold">Vendor</th>
            <th className="px-4 py-3 text-right font-semibold">Price</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            {renderAction ? <th className="px-4 py-3 text-right font-semibold">Action</th> : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {products.map((product) => {
            const image = productImage(product.image.images);
            return (
              <tr key={product.id} className="bg-card">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-surface-muted text-muted-foreground">
                      {image ? (
                        <Image src={image} alt="" fill sizes="40px" className="object-cover" />
                      ) : (
                        <Package className="size-4" aria-hidden />
                      )}
                    </span>
                    <Link
                      href={`/products/${product.id}`}
                      className="max-w-56 truncate font-semibold hover:text-primary hover:underline"
                    >
                      {product.title}
                    </Link>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{product.vendorTitle}</td>
                <td className="px-4 py-3 text-right font-semibold">
                  {formatMoney(product.minPrice)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone={product.appearance === 'public' ? 'success' : 'outline'}>
                      {product.appearance === 'public' ? 'Public' : 'Private'}
                    </Badge>
                    {product.isBlocked ? <Badge tone="destructive">Blocked</Badge> : null}
                    {product.isDeleted ? <Badge tone="destructive">Deleted</Badge> : null}
                    {!product.inStock ? <Badge tone="warning">Out of stock</Badge> : null}
                  </div>
                </td>
                {renderAction ? (
                  <td className="px-4 py-3 text-right">{renderAction(product)}</td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
