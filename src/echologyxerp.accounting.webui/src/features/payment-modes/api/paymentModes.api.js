import { httpClient } from '@/shared/api'

// The API limits all of these to the signed-in user's company.
export const getPaymentModes = ({ signal } = {}) => httpClient.get('/payment-modes/get-payment-modes', { signal })

export const createPaymentMode = (mode) => httpClient.post('/payment-modes/create-payment-mode', mode)

export const updatePaymentMode = (paymentModeId, mode) =>
  httpClient.put(`/payment-modes/update-payment-mode/${paymentModeId}`, mode)

export const deletePaymentMode = (paymentModeId) =>
  httpClient.delete(`/payment-modes/delete-payment-mode/${paymentModeId}`)
