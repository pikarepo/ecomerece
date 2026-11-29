'use client';

import { authAdapter } from '@ecomerece/frontend/auth';
import { Loader2 } from 'lucide-react';
import type { MouseEvent } from 'react';
import { useRef, useState } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui/button';
import { useToast } from '@/components/toast-provider';

export const NEXT_PATH_KEY = 'auth:next';

export function GoogleSignInButton({
  next,
  label = 'Continue with Google',
  variant = 'default',
  size = 'lg',
  className,
  onClick,
}: {
  next?: string;
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);

  async function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (inFlight.current) return;

    inFlight.current = true;
    setPending(true);

    try {
      // Read the current URL at click time rather than during render, so the
      // component stays prerender-safe and still returns to the right page.
      const destination = next ?? `${window.location.pathname}${window.location.search}`;
      sessionStorage.setItem(NEXT_PATH_KEY, destination);
      await authAdapter.signInWithGoogle();
      // The browser is navigating to Google; keep the button disabled.
    } catch (error) {
      inFlight.current = false;
      setPending(false);
      toast({
        tone: 'error',
        title: 'Sign-in failed',
        description:
          error instanceof Error ? error.message : 'Please check your connection and try again.',
      });
    }
  }

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleClick}
      disabled={pending}
      aria-busy={pending}
      className={className}
    >
      {pending ? <Loader2 className="animate-spin" aria-hidden /> : <GoogleMark />}
      {pending ? 'Opening Google…' : label}
    </Button>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.4a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2a7 7 0 0 1-6.6-4.8H1.4v3.1A12 12 0 0 0 12 24Z"
      />
      <path fill="#FBBC05" d="M5.4 14.5a7.2 7.2 0 0 1 0-4.6V6.8H1.4a12 12 0 0 0 0 10.7l4-3Z" />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.8l4 3.1A7 7 0 0 1 12 4.8Z"
      />
    </svg>
  );
}
