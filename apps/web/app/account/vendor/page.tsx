import type { Metadata } from 'next';
import { ProtectedPage } from '@/components/protected-page';
import { noIndex } from '@/lib/seo';
import { VendorAccountView } from './vendor-account-view';

export const metadata: Metadata = {
  title: 'Your store',
  robots: noIndex,
};

export default function VendorAccountPage() {
  return (
    <ProtectedPage
      title="Sign in to manage your store"
      description="Store details and verification are available to the account that owns the vendor."
    >
      <VendorAccountView />
    </ProtectedPage>
  );
}
