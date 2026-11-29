'use client';

import { LockKeyhole, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { GoogleSignInButton } from '@/components/google-sign-in-button';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/auth-provider';

interface AccessGateProps {
  action: 'signin' | 'role';
  title: string;
  description: string;
  requiredRole?: string;
  next?: string;
}

export function AccessGate({
  action,
  title,
  description,
  requiredRole = 'staff',
  next,
}: AccessGateProps) {
  const { signOut } = useAuth();

  return (
    <section className="container-page flex min-h-[60vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm animate-fade-up">
        <div className="mx-auto grid size-12 place-items-center rounded-xl bg-primary-soft text-primary">
          {action === 'signin' ? (
            <LockKeyhole className="size-6" aria-hidden />
          ) : (
            <ShieldAlert className="size-6" aria-hidden />
          )}
        </div>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>

        <div className="mt-6 flex flex-col gap-3">
          {action === 'signin' ? (
            <GoogleSignInButton next={next} className="w-full" />
          ) : (
            <Button variant="outline" onClick={() => void signOut()} className="w-full">
              Switch account
            </Button>
          )}
        </div>

        {action === 'role' ? (
          <p className="mt-4 text-xs text-muted-foreground">
            Signed in as a customer. {requiredRole === 'admin' ? 'Administrator' : 'Staff'} access
            is required for this page.
          </p>
        ) : null}
      </div>
    </section>
  );
}

export function AccessGateShell({ children }: { children: ReactNode }) {
  return <div className="min-h-[60vh]">{children}</div>;
}
