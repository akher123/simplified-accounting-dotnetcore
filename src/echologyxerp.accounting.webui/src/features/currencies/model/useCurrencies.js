import { useQuery } from '@tanstack/react-query'
import { useListMutation } from '@/shared/hooks/useListMutation'
import { createCurrency, getCurrencies, updateCurrency } from '../api/currencies.api'

export const currencyKeys = { all: ['currencies'] }

export const useCurrencies = () => useQuery({ queryKey: currencyKeys.all, queryFn: getCurrencies })

export const useSaveCurrency = () =>
  useListMutation(
    ({ currencyId, values }) => (currencyId ? updateCurrency(currencyId, values) : createCurrency(values)),
    currencyKeys.all,
  )
