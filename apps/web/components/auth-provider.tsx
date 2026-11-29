'use client';

import { useGetMe } from '@ecomerece/frontend';
import { authAdapter } from '@ecomerece/frontend/auth';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react';
import {
  getServerSessionSnapshot,
  getSessionReadySnapshot,
  getSignedInSnapshot,
  subscribeSession,
} from '@/lib/session';

interface AuthContextValue {
  signedIn: boolean;
  isChecking: boolean;
  profile: ReturnType<typeof useGetMe>['data'] | null;
  profileError: unknown;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const signedIn = useSyncExternalStore(
    subscribeSession,
    getSignedInSnapshot,
    getServerSessionSnapshot,
  );
  const sessionReady = useSyncExternalStore(
    subscribeSession,
    getSessionReadySnapshot,
    getServerSessionSnapshot,
  );

  // Only signed-in viewers ask for the profile, so guests never trigger a 401.
  const meQuery = useGetMe({ enabled: signedIn });

  const refreshProfile = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['users', 'me'] });
  }, [queryClient]);

  const signOut = useCallback(async () => {
    await authAdapter.signOut();

    // Remove viewer-scoped caches only: clearing everything would throw away
    // public catalog data and cause a refetch storm after the next sign-in.
    for (const key of ['users', 'auth', 'orders', 'cart', 'addresses', 'stats']) {
      queryClient.removeQueries({ queryKey: [key] });
    }
    queryClient.removeQueries({ queryKey: ['vendors', 'my'] });
    queryClient.removeQueries({ queryKey: ['vendors', 'me'] });

    router.replace('/');
    router.refresh();
  }, [queryClient, router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      signedIn,
      isChecking: !sessionReady || (signedIn && meQuery.isPending),
      profile: meQuery.data ?? null,
      profileError: meQuery.error,
      refreshProfile,
      signOut,
    }),
    [
      signedIn,
      sessionReady,
      meQuery.isPending,
      meQuery.data,
      meQuery.error,
      refreshProfile,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}

export function useSignedIn(): boolean {
  return useSyncExternalStore(subscribeSession, getSignedInSnapshot, getServerSessionSnapshot);
}

export function useProfile() {
  return useAuth().profile;
}
