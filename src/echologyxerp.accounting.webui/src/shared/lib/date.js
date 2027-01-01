// Accounting dates are calendar dates. Never convert them through UTC (no toISOString).

const pad = (number) => String(number).padStart(2, '0')

/** Local calendar date of a Date object as yyyy-MM-dd. */
export function toDateOnly(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const today = () => toDateOnly(new Date())

export const firstDayOfMonth = (date = new Date()) =>
  toDateOnly(new Date(date.getFullYear(), date.getMonth(), 1))

/** Displays a Date or an API value such as 2027-01-01T00:00:00 as yyyy-MM-dd. */
export function formatDate(value) {
  if (!value) return ''
  if (value instanceof Date) return toDateOnly(value)
  return /^\d{4}-\d{2}-\d{2}/.exec(value)?.[0] ?? ''
}

/** Displays an API timestamp as yyyy-MM-dd HH:mm, exactly as the server sent it. */
export function formatDateTime(value) {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(value ?? '')
  return match ? `${match[1]} ${match[2]}` : formatDate(value)
}
