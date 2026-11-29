import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuthView } from './auth-view';
import { noIndex } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your account to check out, track orders and manage your store.',
  robots: noIndex,
};

export default function AuthPage() {
  return (
    <Suspense fallback={null}>
      <AuthView />
    </Suspense>
  );
}
