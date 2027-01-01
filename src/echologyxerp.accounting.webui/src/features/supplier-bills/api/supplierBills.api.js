import { httpClient } from '@/shared/api'

const BASE = '/supplier-bills'

export const searchBills = (params, { signal } = {}) =>
  httpClient.get(`${BASE}/search-supplier-bills`, { params, signal })

export const getBill = (id, { signal } = {}) => httpClient.get(`${BASE}/get-supplier-bill-by-id/${id}`, { signal })

export const getBillLines = (id, { signal } = {}) =>
  httpClient.get(`${BASE}/get-supplier-bill-details-by-id/${id}`, { signal })

/** The supplier's unbilled receives, plus those already on `supplierBillId`. */
export const getBillableReceives = (params, { signal } = {}) =>
  httpClient.get(`${BASE}/get-billable-material-receives`, { params, signal })

export const getNextBillNo = ({ signal } = {}) => httpClient.get(`${BASE}/get-next-bill-no`, { signal })

export const getJournalPreview = (id, { signal } = {}) =>
  httpClient.get(`${BASE}/get-journal-preview/${id}`, { signal })

export const saveDraftBill = (body) => httpClient.post(`${BASE}/save-draft-bill`, body)

export const submitBill = (id) => httpClient.post(`${BASE}/supplier-bill-submit/${id}`)

/** Resolves to the server's message, which names the new BV voucher. */
export const acceptBill = (id) => httpClient.post(`${BASE}/accept-supplier-bill/${id}`)

export const rejectBill = (id, reason) => httpClient.post(`${BASE}/reject-supplier-bill/${id}`, { reason })

export const returnBill = (id, reason) =>
  httpClient.post(`${BASE}/return-for-correction-bill/${id}`, { reason: reason || null })
