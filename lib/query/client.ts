import { QueryClient } from "@tanstack/react-query";

/**
 * Query defaults tuned for an admin portal: data is fresh for 30s, retried once
 * on transient failures, and not refetched aggressively on window focus.
 */
export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
