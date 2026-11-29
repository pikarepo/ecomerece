import type { Metadata } from 'next';
import { Loader2 } from 'lucide-react';
import { noIndex } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Signing in',
  robots: noIndex,
};

export default function AuthCallbackPage() {
  return (
    <div className="container-page grid min-h-[60vh] place-items-center py-16">
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 className="size-6 animate-spin text-primary" aria-hidden />
        <h1 className="text-lg font-bold">Finishing sign-in</h1>
        <p className="text-sm text-muted-foreground">This only takes a moment.</p>
      </div>
    </div>
  );
}
