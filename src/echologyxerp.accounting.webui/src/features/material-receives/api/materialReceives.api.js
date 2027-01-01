import { httpClient } from '@/shared/api'

const BASE = '/material-receives'

// The API limits all of these to the signed-in user's company, and the draft lines to the user.
export const searchMaterialReceives = (params, { signal } = {}) =>
  httpClient.get(`${BASE}/search-material-receives`, { params, signal })

export const getMaterialReceive = (id, { signal } = {}) =>
  httpClient.get(`${BASE}/get-material-receive-by-id/${id}`, { signal })

// Only a preview: the server assigns the number when the receive is saved.
export const getNextMrrNo = ({ signal } = {}) => httpClient.get(`${BASE}/get-next-mrr-no`, { signal })

export const getStoreAccounts = ({ signal } = {}) => httpClient.get(`${BASE}/get-inventory-accounts`, { signal })

export const getItems = ({ signal } = {}) => httpClient.get(`${BASE}/get-items`, { signal })

export const getDraftLines = ({ signal } = {}) => httpClient.get(`${BASE}/get-mrr-temp-lines`, { signal })

export const getDraftTotal = ({ signal } = {}) => httpClient.get(`${BASE}/temp-line-total`, { signal })

// A line id of 0 adds a line.
export const saveDraftLine = (line) => httpClient.post(`${BASE}/save-temp-lines`, line)

export const deleteDraftLine = (lineId) => httpClient.delete(`${BASE}/delete-mrr-temp-lines/${lineId}`)

export const clearDraftLines = () => httpClient.post(`${BASE}/clear-mrr-temp-lines`)

// Replaces the draft lines with the lines of a saved receive.
export const beginEdit = (id) => httpClient.post(`${BASE}/begin-edit/${id}`)

export const saveMaterialReceive = (receive) => httpClient.post(`${BASE}/save-material-receive`, receive)

export const deleteMaterialReceive = (id) => httpClient.delete(`${BASE}/delete-material-receive/${id}`)
