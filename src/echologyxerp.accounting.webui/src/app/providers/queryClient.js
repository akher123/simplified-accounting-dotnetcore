import { QueryClient } from '@tanstack/react-query'

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // A 4xx will not succeed on a second attempt.
        retry: (failureCount, error) => !(error?.status >= 400 && error.status < 500) && failureCount < 1,
      },
      mutations: { retry: false },
    },
  })
}
