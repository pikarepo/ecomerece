import type { Metadata } from 'next';
import { ProtectedPage } from '@/components/protected-page';
import { noIndex } from '@/lib/seo';
import { AddressesView } from './addresses-view';

export const metadata: Metadata = {
  title: 'Delivery addresses',
  robots: noIndex,
};

export default function AddressesPage() {
  return (
    <ProtectedPage
      title="Sign in to manage addresses"
      description="Delivery addresses are stored on your account and reused at checkout."
    >
      <AddressesView />
    </ProtectedPage>
  );
}
