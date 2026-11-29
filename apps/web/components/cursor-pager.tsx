'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CursorPager({
  hasNext,
  hasPrevious,
  isFetching,
  onNext,
  onPrevious,
  onReset,
}: {
  hasNext: boolean;
  hasPrevious: boolean;
  isFetching?: boolean;
  onNext: () => void;
  onPrevious: () => void;
  onReset: () => void;
}) {
  if (!hasNext && !hasPrevious) return null;

  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
      <Button variant="outline" onClick={onPrevious} disabled={!hasPrevious || isFetching}>
        <ChevronLeft aria-hidden /> Previous
      </Button>
      <Button variant="ghost" size="sm" onClick={onReset} disabled={isFetching}>
        Back to first page
      </Button>
      <Button onClick={onNext} disabled={!hasNext || isFetching}>
        Next <ChevronRight aria-hidden />
      </Button>
    </div>
  );
}
