export const MAX_SUGGESTIONS = 12

// The Web Forms pages show a code with its name like this.
export const itemLabel = (item) => [item.itemCode, item.itemName].filter(Boolean).join(' to ')

/** The first items whose code, name or label contains `text`. */
export function searchItems(items, text) {
  const term = text.trim().toLowerCase()
  if (!term) return []

  const found = []
  for (const item of items) {
    if (itemLabel(item).toLowerCase().includes(term)) found.push(item)
    if (found.length === MAX_SUGGESTIONS) break
  }

  return found
}
