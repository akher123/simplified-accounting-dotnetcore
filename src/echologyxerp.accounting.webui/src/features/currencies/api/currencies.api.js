import { httpClient } from '@/shared/api'

// The API limits all of these to the signed-in user's company.
export const getCurrencies = ({ signal } = {}) => httpClient.get('/currencies/get-currencies', { signal })

export const createCurrency = (currency) => httpClient.post('/currencies/create-currency', currency)

export const updateCurrency = (currencyId, currency) =>
  httpClient.put(`/currencies/update-currency/${currencyId}`, currency)

export const deleteCurrency = (currencyId) => httpClient.delete(`/currencies/delete-currency/${currencyId}`)
