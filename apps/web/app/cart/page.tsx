import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ProtectedPage } from '@/components/protected-page';
import { noIndex } from '@/lib/seo';
import { CartView } from './cart-view';

export const metadata: Metadata = {
  title: 'Your cart',
  robots: noIndex,
};

function ProtectedCart({ children }: { children: ReactNode }) {
  return (
    <ProtectedPage
      title="Sign in to see your cart"
      description="Your cart is saved to your account so it follows you between devices."
    >
      {children}
    </ProtectedPage>
  );
}

export default function CartPage() {
  return (
    <ProtectedCart>
      <CartView />
    </ProtectedCart>
  );
}
