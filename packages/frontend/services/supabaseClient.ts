import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | undefined;

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

/**
 * Creates the browser client on first use. Constructing it at module scope
 * throws during server rendering (and `next build`) when the public Supabase
 * environment variables are absent, so callers must run in the browser.
 */
export function getSupabase(): SupabaseClient {
  if (typeof window === 'undefined') {
    throw new Error('The Supabase browser client is only available in the browser.');
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY. Sign-in is unavailable.',
    );
  }

  client ??= createBrowserClient(url, anonKey);
  return client;
}

/**
 * Lazy, backwards-compatible handle. Any property access resolves the real
 * client, so importing this module stays safe on the server.
 */
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, property) {
    const instance = getSupabase();
    const value = Reflect.get(instance, property, instance);
    return typeof value === 'function' ? value.bind(instance) : value;
  },
});
