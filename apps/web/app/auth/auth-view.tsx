'use client';

import { CheckCircle2, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/components/auth-provider';
import { GoogleSignInButton } from '@/components/google-sign-in-button';

const benefits = [
  { icon: ShoppingBag, text: 'Save a cart across devices' },
  { icon: Truck, text: 'Track orders from dispatch to delivery' },
  { icon: ShieldCheck, text: 'Write reviews only after a verified purchase' },
];

export function AuthView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { signedIn, isChecking } = useAuth();
  const next = searchParams.get('next') ?? '/';

  useEffect(() => {
    if (!isChecking && signedIn) {
      router.replace(next);
    }
  }, [isChecking, signedIn, next, router]);

  return (
    <div className="container-page grid flex-1 gap-10 py-12 lg:grid-cols-2 lg:items-center lg:py-20">
      <div className="animate-fade-up">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Welcome back</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Sign in to keep shopping
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
          One account for checkout, order history and reviews. We only use your Google account to
          confirm who you are.
        </p>

        <ul className="mt-8 space-y-3">
          {benefits.map((benefit) => (
            <li key={benefit.text} className="flex items-start gap-3 text-sm">
              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
                <benefit.icon className="size-4" aria-hidden />
              </span>
              <span className="pt-1.5">{benefit.text}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-extrabold tracking-tight">Continue with Google</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          You will be redirected to Google and back again.
        </p>

        <div className="mt-6">
          <GoogleSignInButton next={next} className="w-full" />
        </div>

        {!isChecking && signedIn ? (
          <p className="mt-4 inline-flex items-center gap-2 text-sm text-success">
            <CheckCircle2 className="size-4" aria-hidden /> Already signed in — redirecting…
          </p>
        ) : null}

        <p className="mt-6 text-xs leading-5 text-muted-foreground">
          By continuing you agree to our terms. Your session is kept in your browser; your profile
          is stored in our database.
        </p>
      </div>
    </div>
  );
}
