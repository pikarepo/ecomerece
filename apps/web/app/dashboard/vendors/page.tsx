'use client';

import { useGetAdminVendorsInfinite, useVerifyVendor } from '@ecomerece/frontend';
import { BadgeCheck, Store } from 'lucide-react';
import Link from 'next/link';
import { ProtectedPage } from '@/components/protected-page';
import { PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { useToast } from '@/components/toast-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, initials } from '@/lib/utils';

export default function DashboardVendorsPage() {
  return (
    <ProtectedPage
      role="admin"
      title="Administrator access required"
      description="Vendor verification is handled by marketplace administrators."
    >
      <VendorsPanel />
    </ProtectedPage>
  );
}

function VendorsPanel() {
  const query = useGetAdminVendorsInfinite({ limit: 20 });
  const verify = useVerifyVendor();
  const toast = useToast();

  const vendors = query.data?.pages.flatMap((page) => page.data) ?? [];

  function verifyVendor(vendorId: string) {
    verify.mutate(
      { vendorId },
      {
        onSuccess: () => toast({ tone: 'success', title: 'Vendor verified' }),
        onError: (error) =>
          toast({
            tone: 'error',
            title: 'Could not verify the vendor',
            description: error instanceof Error ? error.message : 'Please try again.',
          }),
      },
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Marketplace"
        title="Vendors"
        description="Review sellers and confirm the ones that have completed onboarding."
      />

      <div className="mt-6">
        <QueryState
          isLoading={query.isLoading}
          error={query.error}
          isEmpty={vendors.length === 0}
          emptyTitle="No vendors"
          emptyMessage="No seller applications have been created yet."
          onRetry={() => void query.refetch()}
        >
          <ul className="space-y-3">
            {vendors.map((vendor) => (
              <li
                key={vendor.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary-soft text-xs font-extrabold text-primary">
                    {vendor.images?.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={vendor.images.logo}
                        alt=""
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      initials(vendor.title)
                    )}
                  </span>
                  <div>
                    <Link
                      href={`/vendors/${vendor.id}`}
                      className="font-semibold hover:text-primary hover:underline"
                    >
                      {vendor.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      @{vendor.slug}
                      {vendor.createdAt ? ` · Joined ${formatDate(vendor.createdAt)}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {vendor.verification?.isVerified ? (
                    <Badge tone="success">
                      <BadgeCheck className="size-3" aria-hidden /> Verified
                    </Badge>
                  ) : (
                    <Badge tone="warning">Pending</Badge>
                  )}
                  {vendor.isDeleted ? <Badge tone="destructive">Deleted</Badge> : null}
                  {!vendor.verification?.isVerified ? (
                    <Button
                      size="sm"
                      onClick={() => verifyVendor(vendor.id)}
                      disabled={verify.isPending}
                    >
                      <Store aria-hidden /> Verify
                    </Button>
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
