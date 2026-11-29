import type { UserResponseReadModel } from '@ecomerece/shared';

export type AuthUser = UserResponseReadModel;

export interface AuthAdapter {
  ensureReady(): Promise<void>;
  isSignedIn(): boolean;
  signInWithGoogle(): Promise<void>;
  getUser(): Promise<Partial<AuthUser> | null>;
  signOut(): Promise<void>;
  getToken(): Promise<string | null>;
  isTokenValid(): Promise<boolean>;
  isExpired(): Promise<boolean>;
  /**
   * Optional so non-browser adapters stay valid. The web adapter implements
   * both so React can subscribe with `useSyncExternalStore` instead of reading
   * session storage during render.
   */
  subscribe?(listener: () => void): () => void;
  getSnapshot?(): boolean;
}
