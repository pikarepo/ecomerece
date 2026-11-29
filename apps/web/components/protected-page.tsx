'use client';

import { AlertCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { AccessGate } from '@/components/access-gate';
import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';

interface ProtectedPageProps {
  title: string;
  description: string;
  role?: 'admin' | 'staff';
  children: ReactNode;
}

export function ProtectedPage({ title, description, role, children }: ProtectedPageProps) {
  const { signedIn, isChecking, profile, profileError, refreshProfile } = useAuth();

  // The session/profile check is the only thing pending here. Render a stable
  // shell without skeletons or loading copy so guests never see a spinner.
  if (isChecking) {
    return <div aria-busy="true" className="min-h-[60vh]" />;
  }

  if (!signedIn) {
    return <AccessGate action="signin" title={title} description={description} />;
  }

  if (profileError) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center py-16">
        <div className="w-full max-w-md rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <AlertCircle className="mx-auto size-7 text-destructive" aria-hidden />
          <h1 className="mt-3 text-xl font-bold">Could not load your account</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your session is active but the profile request failed.
          </p>
          <Button variant="outline" className="mt-5" onClick={() => void refreshProfile()}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (role) {
    const isAllowed = profile?.role === 'admin' || (role === 'staff' && profile?.role === 'vendor');

    if (!isAllowed) {
      return (
        <AccessGate
          action="role"
          title={role === 'admin' ? 'Administrator access required' : 'Seller access required'}
          description={
            role === 'admin'
              ? 'This area is limited to marketplace administrators.'
              : 'This area is available to administrators and verified vendors.'
          }
          requiredRole={role === 'admin' ? 'admin' : 'staff'}
        />
      );
    }
  }

  return <>{children}</>;
}
