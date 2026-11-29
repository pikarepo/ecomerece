import { QueryClient } from '@tanstack/react-query';
import { HttpError } from './http-error';

function shouldRetry(failureCount: number, error: unknown): boolean {
  // A validation, auth or not-found error will not fix itself on retry.
  if (error instanceof HttpError && error.status !== 0 && error.status < 500) {
    return false;
  }
  return failureCount < 2;
}

/**
 * Creates a client per mount (inside `useState`). A module-level client would
 * leak cache between requests during SSR and survive HMR in development.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

/** Kept for non-React callers; React code should use `createQueryClient()`. */
export const queryClient = createQueryClient();
