import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { ApiError } from '@/shared/api'
import { useListMutation } from '@/shared/hooks/useListMutation'
import {
  acceptBill,
  getBill,
  getBillLines,
  getBillableReceives,
  getJournalPreview,
  getNextBillNo,
  rejectBill,
  returnBill,
  saveDraftBill,
  searchBills,
  submitBill,
} from '../api/supplierBills.api'

export const PAGE_SIZE = 20

export const billKeys = { all: ['supplier-bills'] }

export const useBillSearch = (filters, page) =>
  useQuery({
    queryKey: [...billKeys.all, 'search', filters, page],
    queryFn: ({ signal }) => searchBills({ ...filters, pageNumber: page, pageSize: PAGE_SIZE }, { signal }),
    placeholderData: keepPreviousData,
    // Other people move bills along, so a list is read again each time it is shown.
    staleTime: 0,
  })

// A form is filled from these, so they are never taken from an earlier visit.
const FRESH = { gcTime: 0, staleTime: 0 }

export const useBill = (id) =>
  useQuery({
    queryKey: [...billKeys.all, 'bill', id],
    queryFn: async ({ signal }) => {
      const bill = await getBill(id, { signal })
      if (!bill) throw new ApiError(404, ['Supplier bill not found.'])
      return bill
    },
    enabled: id > 0,
    ...FRESH,
  })

export const useBillLines = (id) =>
  useQuery({
    queryKey: [...billKeys.all, 'lines', id],
    queryFn: ({ signal }) => getBillLines(id, { signal }),
    ...FRESH,
  })

export const useBillableReceives = (supplierId, billId) =>
  useQuery({
    queryKey: [...billKeys.all, 'billable', supplierId, billId],
    queryFn: ({ signal }) =>
      getBillableReceives({ supplierId, supplierBillId: billId || undefined }, { signal }),
    enabled: supplierId > 0,
    ...FRESH,
  })

export const useNextBillNo = (enabled) =>
  useQuery({ queryKey: [...billKeys.all, 'next-no'], queryFn: getNextBillNo, enabled, ...FRESH })

export const useJournalPreview = (id, enabled) =>
  useQuery({
    queryKey: [...billKeys.all, 'journal', id],
    queryFn: ({ signal }) => getJournalPreview(id, { signal }),
    enabled,
    ...FRESH,
  })

/**
 * Saves the draft, then submits it when asked. A failed submit is returned rather than thrown,
 * because the draft is saved by then. The caller refreshes the queries.
 */
export const useSaveBill = () =>
  useMutation({
    mutationFn: async ({ submit, ...draft }) => {
      const id = await saveDraftBill(draft)
      if (!submit) return { id }

      try {
        await submitBill(id)
        return { id }
      } catch (submitError) {
        return { id, submitError }
      }
    },
  })

const VERIFY = { accept: acceptBill, reject: rejectBill, return: returnBill }

export const useVerifyBill = (id) =>
  useListMutation(({ action, reason }) => VERIFY[action](id, reason), billKeys.all)
