/** Formats with thousands separators. Most screens use 3 decimals; pass 2 where needed. */
export function formatAmount(value, decimals = 3) {
  if (value === null || value === undefined || value === '') return ''

  const number = Number(value)
  if (!Number.isFinite(number)) return ''

  return number.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

/** Reads a typed amount such as "1,250.500". Anything that is not a number becomes 0. */
export function parseAmount(value) {
  const number = Number(String(value ?? '').replaceAll(',', '').trim())
  return Number.isFinite(number) ? number : 0
}
