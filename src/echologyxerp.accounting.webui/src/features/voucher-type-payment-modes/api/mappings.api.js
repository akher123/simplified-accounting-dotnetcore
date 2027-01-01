import { httpClient } from '@/shared/api'

const BASE = '/voucher-type-payment-modes'

// All mappings of the signed-in user's company.
export const getMappings = ({ signal } = {}) =>
  httpClient.get(`${BASE}/get-voucher-type-payment-modes-by-voucherTypeId`, { signal })

export const getMappedModeIds = (voucherTypeId, { signal } = {}) =>
  httpClient.get(`${BASE}/get-mapped-mode-ids`, { params: { voucherTypeId }, signal })

/** Replaces the payment modes of one voucher type. An empty list removes them all. */
export const setMappedModes = ({ voucherTypeId, paymentModeIds }) =>
  httpClient.put(`${BASE}/set-mapped-modes`, { voucherTypeId, paymentModeIds })
