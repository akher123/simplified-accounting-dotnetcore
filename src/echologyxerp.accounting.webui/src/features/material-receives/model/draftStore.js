// The server keeps the draft lines of a user, but not which receive they belong to or the header
// fields. That is remembered here, per user, so that a refresh or a later visit can carry on.
//
// draft: { materialReceiveId (0 = new), values (header form), dirty, mrrNo, supplier, store }

const keyFor = (userId) => `erp-mrr-draft-${userId}`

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

export const draftPath = (draft) => `/material-receives/${draft.materialReceiveId || 'new'}`

export const draftName = (draft) =>
  draft.materialReceiveId ? `MRR ${draft.mrrNo}` : 'a new material receive'
