'use client';

import { useGetAdminPaginatedReviews, useGetVendorPaginatedReviews } from '@ecomerece/frontend';
import { BadgeCheck, Star } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { CursorPager } from '@/components/cursor-pager';
import { PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { Badge } from '@/components/ui/badge';
import { cn, formatDate } from '@/lib/utils';
import { useCursorPagination } from '@/lib/use-cursor-pagination';

export default function DashboardReviewsPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';

  return (
    <>
      <PageHeader
        eyebrow="Moderation"
        title={isAdmin ? 'All reviews' : 'Your reviews'}
        description={
          isAdmin
            ? 'Feedback across the marketplace, including reported and blocked reviews.'
            : 'Feedback left on products your store sells.'
        }
      />
      <div className="mt-6">{isAdmin ? <AdminReviews /> : <VendorReviews />}</div>
    </>
  );
}

function AdminReviews() {
  const pager = useCursorPagination(20);
  const query = useGetAdminPaginatedReviews({
    limit: pager.limit,
    direction: 'next',
    cursor: pager.cursor,
  });
  const reviews = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <>
      <QueryState
        isLoading={query.isLoading}
        error={query.error}
        isEmpty={reviews.length === 0}
        emptyTitle="No reviews"
        emptyMessage="Reviews appear here once buyers rate their purchases."
        onRetry={() => void query.refetch()}
      >
        <ReviewList reviews={reviews} />
      </QueryState>
      <CursorPager
        hasNext={Boolean(meta?.hasMore)}
        hasPrevious={pager.hasPrevious}
        isFetching={query.isFetching}
        onNext={() => pager.next(meta?.nextCursor)}
        onPrevious={pager.previous}
        onReset={pager.reset}
      />
    </>
  );
}

function VendorReviews() {
  const pager = useCursorPagination(20);
  const query = useGetVendorPaginatedReviews({
    limit: pager.limit,
    direction: 'next',
    cursor: pager.cursor,
  });
  const reviews = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <>
      <QueryState
        isLoading={query.isLoading}
        error={query.error}
        isEmpty={reviews.length === 0}
        emptyTitle="No reviews"
        emptyMessage="Reviews for your products will show up here."
        onRetry={() => void query.refetch()}
      >
        <ReviewList reviews={reviews} />
      </QueryState>
      <CursorPager
        hasNext={Boolean(meta?.hasMore)}
        hasPrevious={pager.hasPrevious}
        isFetching={query.isFetching}
        onNext={() => pager.next(meta?.nextCursor)}
        onPrevious={pager.previous}
        onReset={pager.reset}
      />
    </>
  );
}

function ReviewList({
  reviews,
}: {
  reviews: {
    _id: string;
    authorName: string;
    rating: number;
    title: string;
    comment: string;
    createdAt: Date;
    isVerifiedPurchase: boolean;
    vendorReply: string | null;
  }[];
}) {
  return (
    <ul className="space-y-3">
      {reviews.map((review) => (
        <li key={review._id} className="rounded-xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-semibold">{review.authorName || 'Verified buyer'}</p>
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
            {review.isVerifiedPurchase ? (
              <Badge tone="success">
                <BadgeCheck className="size-3" aria-hidden /> Verified
              </Badge>
            ) : null}
            <span className="ml-auto text-xs text-muted-foreground">
              {formatDate(review.createdAt)}
            </span>
          </div>
          <p className="mt-2 font-bold">{review.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{review.comment}</p>
          {review.vendorReply ? (
            <p className="mt-2 rounded-lg bg-surface-muted p-3 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">Seller reply: </span>
              {review.vendorReply}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
