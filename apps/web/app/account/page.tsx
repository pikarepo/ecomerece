import type { Metadata } from 'next';
import { ProtectedPage } from '@/components/protected-page';
import { noIndex } from '@/lib/seo';
import { AccountView } from './account-view';

export const metadata: Metadata = {
  title: 'Your account',
  robots: noIndex,
};

export default function AccountPage() {
  return (
    <ProtectedPage
      title="Sign in to your account"
      description="Manage your profile, delivery addresses and order history in one place."
    >
      <AccountView />
    </ProtectedPage>
  );
}
