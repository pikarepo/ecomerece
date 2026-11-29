'use client';

import { useGetPaginatedReviews } from '@ecomerece/frontend';
import { BadgeCheck, ThumbsDown, ThumbsUp } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { CursorPager } from '@/components/cursor-pager';
import { PageContainer, PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/input';
import { cn, formatDate, initials } from '@/lib/utils';
import { useCursorPagination } from '@/lib/use-cursor-pagination';

export function ReviewsView() {
  const [rating, setRating] = useState<string>('');
  const pager = useCursorPagination(12);

  const query = useGetPaginatedReviews({
    limit: pager.limit,
    cursor: pager.cursor,
    direction: 'next',
    rating: rating ? Number(rating) : undefined,
  });

  const reviews = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Feedback"
        title="Customer reviews"
        description="Honest feedback from buyers who received their order. Sellers can reply, but they cannot edit a review."
        actions={
          <div className="flex items-center gap-2">
            <label htmlFor="rating-filter" className="text-sm font-semibold">
              Rating
            </label>
            <Select
              id="rating-filter"
              value={rating}
              onChange={(event) => {
                pager.reset();
                setRating(event.target.value);
              }}
              className="w-36"
            >
              <option value="">All ratings</option>
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value} stars
                </option>
              ))}
            </Select>
          </div>
        }
      />

      <div className="mt-8">
        <QueryState
          isLoading={query.isLoading}
          error={query.error}
          isEmpty={reviews.length === 0}
          emptyTitle="No reviews match that filter"
          emptyMessage="Try another rating, or be the first to review a purchase."
          onRetry={() => void query.refetch()}
        >
          <ul className="grid gap-4 lg:grid-cols-2">
            {reviews.map((review) => (
              <li key={review._id} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-start gap-3">
                  <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-primary-soft text-xs font-bold text-primary">
                    {review.authorAvatar ? (
                      <Image
                        src={review.authorAvatar}
                        alt=""
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    ) : (
                      initials(review.authorName)
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">
                      {review.authorName || 'Verified buyer'}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
                  </div>
                  <span
                    className="inline-flex items-center gap-0.5"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, index) => (
                      <span
                        key={index}
                        aria-hidden
                        className={cn(
                          'text-sm',
                          index < review.rating ? 'text-warning' : 'text-muted-foreground/35',
                        )}
                      >
                        ★
                      </span>
                    ))}
                  </span>
                </div>

                <h2 className="mt-4 font-bold">{review.title}</h2>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{review.comment}</p>

                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  {review.isVerifiedPurchase ? (
                    <Badge tone="success">
                      <BadgeCheck className="size-3" aria-hidden /> Verified purchase
                    </Badge>
                  ) : null}
                  <span className="inline-flex items-center gap-1">
                    <ThumbsUp className="size-3.5" aria-hidden /> {review.likes}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ThumbsDown className="size-3.5" aria-hidden /> {review.dislikes}
                  </span>
                </div>

                {review.vendorReply ? (
                  <div className="mt-4 rounded-lg bg-surface-muted p-3">
                    <p className="text-xs font-semibold">Seller reply</p>
                    <p className="mt-1 text-sm text-muted-foreground">{review.vendorReply}</p>
                  </div>
                ) : null}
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
