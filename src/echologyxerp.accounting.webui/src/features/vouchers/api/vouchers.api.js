import { httpClient } from '@/shared/api'

const BASE = '/vouchers'

// The API limits all of these to the signed-in user's company, and the draft lines to the user.
export const searchVouchers = (params, { signal } = {}) =>
  httpClient.getList(`${BASE}/search-vouchers`, { params, signal })

export const getVoucher = (id, { signal } = {}) => httpClient.get(`${BASE}/get-voucher-by-id/${id}`, { signal })

export const getVoucherLines = (id, { signal } = {}) => httpClient.get(`${BASE}/get-voucher-lines/${id}`, { signal })

// Only a preview until a voucher is saved with it, so it is read again just before saving.
export const getNextPostNo = ({ signal } = {}) => httpClient.get(`${BASE}/next-voucher-no`, { signal })

export const getDraftLines = ({ signal } = {}) => httpClient.get(`${BASE}/temp-lines`, { signal })

export const getDraftBalance = ({ signal } = {}) => httpClient.get(`${BASE}/get-voucher-temp-balance`, { signal })

// A line id of 0 adds a line.
export const saveDraftLine = (line) => httpClient.post(`${BASE}/save-temp-voucher-lines`, line)

export const deleteDraftLine = (lineId) => httpClient.delete(`${BASE}/delete-voucher-temp-lines/${lineId}`)

export const clearDraftLines = () => httpClient.post(`${BASE}/clear-temp-lines`)

// Replaces the draft lines with the lines of a saved voucher.
export const beginEdit = (id) => httpClient.post(`${BASE}/begin-edit-voucher/${id}`)

// Saving always sends the voucher for approval.
export const saveVoucher = (voucher) => httpClient.post(`${BASE}/save-voucher`, voucher)

export const deleteVoucher = (id) => httpClient.delete(`${BASE}/delete-voucher/${id}`)

// Approved bill vouchers on an account that still have something to pay.
export const getPendingBills = (accountId, { signal } = {}) =>
  httpClient.get(`${BASE}/get-pending-bills`, { params: { accountId }, signal })

export const approveVoucher = (id) => httpClient.post(`${BASE}/approve-voucher/${id}`)

export const rejectVoucher = (id, rejectionReason) =>
  httpClient.post(`${BASE}/reject-voucher/${id}`, { rejectionReason })
