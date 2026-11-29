import { authAdapter } from '@ecomerece/frontend/auth';

let ready = false;
let readyPromise: Promise<void> | null = null;
const readyListeners = new Set<() => void>();

function markReady(): void {
  if (ready) return;
  ready = true;
  for (const listener of readyListeners) listener();
}

/** Resolves once the adapter has read the stored session (browser only). */
export function ensureSessionReady(): Promise<void> {
  readyPromise ??= authAdapter.ensureReady().finally(markReady);
  return readyPromise;
}

export function subscribeSession(listener: () => void): () => void {
  const unsubscribeAuth = authAdapter.subscribe?.(listener) ?? (() => undefined);
  readyListeners.add(listener);
  void ensureSessionReady();

  return () => {
    unsubscribeAuth();
    readyListeners.delete(listener);
  };
}

export function getSignedInSnapshot(): boolean {
  return authAdapter.getSnapshot?.() ?? false;
}

export function getSessionReadySnapshot(): boolean {
  return ready;
}

/** The server never has the browser session, so SSR always renders signed out. */
export function getServerSessionSnapshot(): false {
  return false;
}
