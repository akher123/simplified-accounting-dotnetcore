import { httpClient } from '@/shared/api'

export const getSuppliers = ({ includeInactive = false, signal } = {}) =>
  httpClient.get('/suppliers/get-suppliers', { params: { includeInactive }, signal })

// Creating a supplier also creates its account head in the chart of accounts.
export const createSupplier = (supplier) => httpClient.post('/suppliers/create-supplier', supplier)

export const updateSupplier = (supplierId, supplier) =>
  httpClient.put(`/suppliers/update-supplier/${supplierId}`, supplier)

// Marks the supplier inactive; nothing is removed.
export const deleteSupplier = (supplierId) => httpClient.delete(`/suppliers/delete-supplier/${supplierId}`)
