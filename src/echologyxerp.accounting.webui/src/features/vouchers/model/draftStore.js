// The server keeps the draft lines of a user, but not which voucher they belong to or the header
// fields. That is remembered here, per user, so that a refresh or a later visit can carry on.
//
// draft: { voucherId (0 = new), values (header form), dirty, voucherNo }

const keyFor = (userId) => `erp-voucher-draft-${userId}`

export function readDraft(userId) {
  try {
    return JSON.parse(localStorage.getItem(keyFor(userId)))
  } catch {
    return null
  }
}

export function writeDraft(userId, draft) {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(draft))
  } catch {
    // Without storage the draft lines are still on the server; only resuming is lost.
  }
}

export function removeDraft(userId) {
  try {
    localStorage.removeItem(keyFor(userId))
  } catch {
    // Nothing was stored then.
  }
}

export const draftPath = (draft) => `/vouchers/${draft.voucherId || 'new'}`

export const draftName = (draft) => (draft.voucherId ? `voucher ${draft.voucherNo}` : 'a new voucher')
