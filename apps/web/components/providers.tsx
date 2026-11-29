'use client';

import { createQueryClient } from '@ecomerece/frontend';
import { QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, Suspense, useState } from 'react';
import { AuthProvider } from '@/components/auth-provider';
import { OAuthCallback } from '@/components/oauth-callback';
import { ThemeProvider } from '@/components/theme-provider';
import { ToastProvider } from '@/components/toast-provider';

export function Providers({ children }: { children: ReactNode }) {
  // Created per mount so SSR requests and HMR never share a cache.
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <Suspense fallback={null}>
              <OAuthCallback />
            </Suspense>
            {children}
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
