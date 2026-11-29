import type { Metadata } from 'next';
import { Compass } from 'lucide-react';
import Link from 'next/link';
import { buttonClassName } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Page not found',
};

export default function NotFound() {
  return (
    <div className="container-page grid min-h-[60vh] place-items-center py-16">
      <div className="max-w-md text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-primary-soft text-primary">
          <Compass className="size-6" aria-hidden />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight">We could not find that page</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          The link may be out of date, or the product may have been removed by its seller.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonClassName()}>
            Back to home
          </Link>
          <Link href="/products" className={buttonClassName({ variant: 'outline' })}>
            Browse products
          </Link>
        </div>
      </div>
    </div>
  );
}
