// packages/frontend/adapters/auth/auth-adapter.web.ts

import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabase, isSupabaseConfigured } from '../../services/supabaseClient';
import type { AuthAdapter, AuthUser } from './auth-adapter.interface';

/**
 * Supabase-backed auth for the browser.
 *
 * Everything is lazy: the client is only created in the browser and only when
 * the public env vars exist, so importing this module during SSR or `next
 * build` cannot fail. `subscribe`/`getSnapshot` expose the session flag to
 * `useSyncExternalStore`, which keeps rendered markup identical on the server
 * (always signed out) and on the first client render.
 */
class SupabaseWebAuthAdapter implements AuthAdapter {
  private hasSession = false;
  private readyPromise: Promise<void> | null = null;
  private listeners = new Set<() => void>();

  private getClient(): SupabaseClient | null {
    if (typeof window === 'undefined' || !isSupabaseConfigured()) return null;
    try {
      return getSupabase();
    } catch {
      return null;
    }
  }

  private setSession(next: boolean): void {
    if (next === this.hasSession) return;
    this.hasSession = next;
    for (const listener of this.listeners) listener();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): boolean {
    return this.hasSession;
  }

  ensureReady(): Promise<void> {
    this.readyPromise ??= (async () => {
      const supabase = this.getClient();
      if (!supabase) {
        this.setSession(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      this.setSession(Boolean(session));

      supabase.auth.onAuthStateChange((_event, nextSession) => {
        this.setSession(Boolean(nextSession));
      });
    })();

    return this.readyPromise;
  }

  isSignedIn(): boolean {
    return this.hasSession;
  }

  async getUser(): Promise<Partial<AuthUser> | null> {
    await this.ensureReady();
    const supabase = this.getClient();
    if (!supabase) return null;

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;

    const metadata = user.user_metadata ?? {};
    return {
      id: user.id,
      email: user.email ?? '',
      fullName: metadata.full_name ?? metadata.name ?? '',
    };
  }

  async signInWithGoogle(): Promise<void> {
    const supabase = this.getClient();
    if (!supabase) {
      throw new Error(
        'Google sign-in is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.',
      );
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) throw error;
  }

  async signOut(): Promise<void> {
    const supabase = this.getClient();
    if (!supabase) return;

    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    this.setSession(false);
  }

  async getToken(): Promise<string | null> {
    const supabase = this.getClient();
    if (!supabase) return null;

    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();
    if (error || !session) return null;

    return session.access_token;
  }

  async isTokenValid(): Promise<boolean> {
    const token = await this.getToken();
    if (!token) return false;
    return !(await this.isExpired());
  }

  async isExpired(): Promise<boolean> {
    const supabase = this.getClient();
    if (!supabase) return true;

    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();
    if (error || !session) return true;

    const expiresAt = session.expires_at;
    if (!expiresAt) return true;

    return expiresAt * 1000 <= Date.now();
  }
}

export const authAdapter: AuthAdapter = new SupabaseWebAuthAdapter();
