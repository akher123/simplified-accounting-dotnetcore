import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useListMutation } from '@/shared/hooks/useListMutation'
import { createSupplier, getSuppliers, updateSupplier } from '../api/suppliers.api'

export const supplierKeys = { all: ['suppliers'] }

export const useSuppliers = ({ includeInactive = false } = {}) =>
  useQuery({
    queryKey: [...supplierKeys.all, { includeInactive }],
    queryFn: ({ signal }) => getSuppliers({ includeInactive, signal }),
    placeholderData: keepPreviousData,
  })

export const useSaveSupplier = () =>
  useListMutation(
    ({ supplierId, values }) => (supplierId ? updateSupplier(supplierId, values) : createSupplier(values)),
    supplierKeys.all,
  )
