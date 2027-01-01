import { httpClient } from '@/shared/api'

// Voucher types are shared by all companies.
export const getVoucherTypes = ({ signal } = {}) => httpClient.get('/voucher-types/get-voucher-types', { signal })

export const createVoucherType = (voucherType) => httpClient.post('/voucher-types/create', voucherType)

export const updateVoucherType = (voucherTypeId, voucherType) =>
  httpClient.put(`/voucher-types/update-voucher-type/${voucherTypeId}`, voucherType)

export const deleteVoucherType = (voucherTypeId) =>
  httpClient.delete(`/voucher-types/delete-voucher-type/${voucherTypeId}`)
