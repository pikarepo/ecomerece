'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { NEXT_PATH_KEY } from '@/components/google-sign-in-button';
import { useToast } from '@/components/toast-provider';
import { ensureSessionReady } from '@/lib/session';

function errorFromUrl(): string | null {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const query = new URLSearchParams(window.location.search);
  return (
    hash.get('error_description') ?? query.get('error_description') ?? query.get('error') ?? null
  );
}

export function OAuthCallback() {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const ran = useRef(false);

  useEffect(() => {
    if (pathname !== '/auth/callback' || ran.current) return;
    ran.current = true;

    async function finish() {
      await ensureSessionReady();

      const next = sessionStorage.getItem(NEXT_PATH_KEY) ?? '/';
      sessionStorage.removeItem(NEXT_PATH_KEY);

      const error = errorFromUrl();
      if (error) {
        toast({ tone: 'error', title: 'Sign-in cancelled', description: error });
        router.replace('/auth');
        return;
      }

      // Supabase parses the URL fragment asynchronously; give it one tick.
      await new Promise((resolve) => window.setTimeout(resolve, 150));

      if (authSessionPresent()) {
        toast({ tone: 'success', title: 'Signed in', description: 'Welcome back.' });
        router.replace(next);
      } else {
        toast({
          tone: 'error',
          title: 'Sign-in failed',
          description: 'Google did not return a session. Please try again.',
        });
        router.replace('/auth');
      }
    }

    void finish();
  }, [pathname, router, toast]);

  return null;
}

function authSessionPresent(): boolean {
  return Boolean(document.cookie.includes('-auth-token')) || hasSupabaseLocalStorage();
}

function hasSupabaseLocalStorage(): boolean {
  try {
    return Object.keys(window.localStorage).some((key) => key.startsWith('sb-'));
  } catch {
    return false;
  }
}
