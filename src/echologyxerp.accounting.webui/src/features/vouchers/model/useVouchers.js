import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/shared/api'
import {
  approveVoucher,
  beginEdit,
  clearDraftLines,
  getDraftBalance,
  getDraftLines,
  getNextPostNo,
  getPendingBills,
  getVoucher,
  getVoucherLines,
  rejectVoucher,
  searchVouchers,
} from '../api/vouchers.api'
import { readDraft, writeDraft } from './draftStore'
import { toHeaderValues, VOUCHER_STATUS } from './voucherRules'

export const PAGE_SIZE = 20

export const voucherKeys = {
  // Lists and saved vouchers. Saving, deleting and deciding refresh them.
  all: ['vouchers'],
  draft: ['voucher-draft-lines'],
  pendingBills: ['voucher-pending-bills'],
}

export const useVoucherSearch = (filters, page) =>
  useQuery({
    queryKey: [...voucherKeys.all, 'search', filters, page],
    queryFn: ({ signal }) => searchVouchers({ ...filters, pageNumber: page, pageSize: PAGE_SIZE }, { signal }),
    placeholderData: keepPreviousData,
    // Other people submit and approve, so a list is read again on each visit.
    staleTime: 0,
  })

export const useVoucher = (id) =>
  useQuery({
    queryKey: [...voucherKeys.all, 'one', id],
    // The API answers with nothing when there is no such voucher.
    queryFn: async ({ signal }) => (await getVoucher(id, { signal })) ?? null,
    enabled: id > 0,
    staleTime: 0,
  })

export const useVoucherLines = (id) =>
  useQuery({
    queryKey: [...voucherKeys.all, 'lines', id],
    queryFn: ({ signal }) => getVoucherLines(id, { signal }),
    enabled: id > 0,
    staleTime: 0,
  })

export const useNextPostNo = (enabled) =>
  useQuery({ queryKey: ['voucher-next-no'], queryFn: getNextPostNo, enabled, staleTime: 0 })

export const useDraftLines = () =>
  useQuery({
    queryKey: voucherKeys.draft,
    queryFn: async ({ signal }) => {
      const [lines, balance] = await Promise.all([getDraftLines({ signal }), getDraftBalance({ signal })])
      return { lines, balance }
    },
    // The lines of the voucher opened before must never show up for the next one.
    gcTime: 0,
    staleTime: 0,
  })

export const usePendingBills = (accountId, enabled) =>
  useQuery({
    queryKey: [...voucherKeys.pendingBills, accountId],
    queryFn: ({ signal }) => getPendingBills(accountId, { signal }),
    enabled: enabled && accountId > 0,
    staleTime: 0,
  })

/** Makes the server's draft lines those of `voucherId` (0 = new) and describes the draft. */
async function openDraft(userId, voucherId) {
  const current = readDraft(userId)

  // Carry on with unsaved work. An untouched saved voucher is read again, as it may have changed.
  if (current?.voucherId === voucherId && (current.dirty || voucherId === 0)) return current

  let draft = { voucherId: 0, values: null, dirty: false }

  if (voucherId === 0) {
    await clearDraftLines()
  } else {
    const voucher = await getVoucher(voucherId)
    if (!voucher) throw new ApiError(404, ['Voucher not found.'])
    if (voucher.voucherStatus === VOUCHER_STATUS.approved) {
      throw new ApiError(409, ['Approved vouchers cannot be edited.'])
    }

    await beginEdit(voucherId)
    draft = { voucherId, values: toHeaderValues(voucher), dirty: false, voucherNo: voucher.voucherNo }
  }

  writeDraft(userId, draft)
  return draft
}

// `visit` is unique per navigation, so every visit opens the draft afresh and never from the cache.
export const useOpenDraft = ({ userId, voucherId, visit, enabled }) =>
  useQuery({
    queryKey: ['voucher-editor', userId, voucherId, visit],
    queryFn: () => openDraft(userId, voucherId),
    enabled,
    gcTime: 0,
    // It writes on the server, so it must run once only.
    staleTime: Infinity,
    refetchOnReconnect: false,
    retry: false,
  })

/** Approve or reject: `mutate({ voucherId, action: 'approve' | 'reject', reason })`. */
export function useDecideVoucher() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ voucherId, action, reason }) =>
      action === 'approve' ? approveVoucher(voucherId) : rejectVoucher(voucherId, reason),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: voucherKeys.all }),
        queryClient.invalidateQueries({ queryKey: voucherKeys.pendingBills }),
      ]),
  })
}
