import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ApiError } from '@/shared/api'
import {
  beginEdit,
  clearDraftLines,
  getDraftLines,
  getDraftTotal,
  getItems,
  getMaterialReceive,
  getNextMrrNo,
  getStoreAccounts,
  searchMaterialReceives,
} from '../api/materialReceives.api'
import { readDraft, writeDraft } from './draftStore'
import { toReceiptValues } from './materialReceiveSchema'

export const PAGE_SIZE = 20

export const receiveKeys = {
  // The search list. Saving or deleting refreshes it.
  all: ['material-receives'],
  lines: ['mrr-draft-lines'],
}

export const useMaterialReceiveSearch = (filters, page) =>
  useQuery({
    queryKey: [...receiveKeys.all, filters, page],
    queryFn: ({ signal }) =>
      searchMaterialReceives({ ...filters, pageNumber: page, pageSize: PAGE_SIZE }, { signal }),
    placeholderData: keepPreviousData,
  })

export const useStoreAccounts = () => useQuery({ queryKey: ['mrr-store-accounts'], queryFn: getStoreAccounts })

// Several thousand rows that rarely change.
export const useItems = () => useQuery({ queryKey: ['mrr-items'], queryFn: getItems, staleTime: 5 * 60_000 })

export const useNextMrrNo = (enabled) =>
  useQuery({ queryKey: ['mrr-next-no'], queryFn: getNextMrrNo, enabled, staleTime: 0 })

export const useDraftLines = (enabled) =>
  useQuery({
    queryKey: receiveKeys.lines,
    queryFn: async ({ signal }) => {
      const [lines, total] = await Promise.all([getDraftLines({ signal }), getDraftTotal({ signal })])
      return { lines, total }
    },
    enabled,
    // The lines of the receive opened before must never show up for the next one.
    gcTime: 0,
    staleTime: 0,
  })

/** Makes the server's draft lines those of `materialReceiveId` (0 = new) and describes the draft. */
async function openDraft(userId, materialReceiveId) {
  const current = readDraft(userId)

  // Carry on with unsaved work. An untouched saved receive is read again, as it may have changed.
  if (current?.materialReceiveId === materialReceiveId && (current.dirty || materialReceiveId === 0)) {
    return current
  }

  let draft = { materialReceiveId: 0, values: null, dirty: false }

  if (materialReceiveId === 0) {
    await clearDraftLines()
  } else {
    const receive = await getMaterialReceive(materialReceiveId)
    if (!receive) throw new ApiError(404, ['Material receive not found.'])

    await beginEdit(materialReceiveId)
    draft = {
      materialReceiveId,
      values: toReceiptValues(receive),
      dirty: false,
      mrrNo: receive.mrrNo,
      supplier: { id: receive.supplierId, name: receive.supplierName || `Supplier #${receive.supplierId}` },
      store: {
        id: receive.accountId,
        code: receive.accountCode,
        name: receive.accountName || `Account #${receive.accountId}`,
      },
    }
  }

  writeDraft(userId, draft)
  return draft
}

// `visit` is unique per navigation, so every visit opens the draft afresh and never from the cache.
export const useOpenDraft = ({ userId, materialReceiveId, visit, enabled }) =>
  useQuery({
    queryKey: ['mrr-editor', userId, materialReceiveId, visit],
    queryFn: () => openDraft(userId, materialReceiveId),
    enabled,
    gcTime: 0,
    // It writes on the server, so it must run once only.
    staleTime: Infinity,
    refetchOnReconnect: false,
    retry: false,
  })
