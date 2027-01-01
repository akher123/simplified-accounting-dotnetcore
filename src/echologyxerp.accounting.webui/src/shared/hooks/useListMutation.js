import { useMutation, useQueryClient } from '@tanstack/react-query'

/**
 * A write that refreshes the queries under `queryKey`. It refreshes after a failure too:
 * a 404 or 409 usually means the list on screen is out of date.
 */
export function useListMutation(mutationFn, queryKey) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  })
}
