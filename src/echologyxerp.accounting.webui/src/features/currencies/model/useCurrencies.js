import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createCurrency, deleteCurrency, getCurrencies, updateCurrency } from '../api/currencies.api'

const currencyKeys = { all: ['currencies'] }

export const useCurrencies = () => useQuery({ queryKey: currencyKeys.all, queryFn: getCurrencies })

// Refresh after a failure too: a 404 or 409 usually means the list on screen is out of date.
function useCurrencyMutation(mutationFn) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: currencyKeys.all }),
  })
}

export const useSaveCurrency = () =>
  useCurrencyMutation(({ currencyId, values }) =>
    currencyId ? updateCurrency(currencyId, values) : createCurrency(values),
  )

export const useDeleteCurrency = () => useCurrencyMutation(deleteCurrency)
