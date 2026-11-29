import type { Metadata } from 'next';
import { ProtectedPage } from '@/components/protected-page';
import { noIndex } from '@/lib/seo';
import { OrdersView } from './orders-view';

export const metadata: Metadata = {
  title: 'Your orders',
  robots: noIndex,
};

export default function OrdersPage() {
  return (
    <ProtectedPage
      title="Sign in to see your orders"
      description="Order history and delivery tracking are tied to your account."
    >
      <OrdersView />
    </ProtectedPage>
  );
}
