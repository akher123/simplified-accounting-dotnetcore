import { describe, expect, it } from 'vitest'
import { firstDayOfMonth, formatDate, formatDateTime, toDateOnly } from './date'

describe('date helpers', () => {
  it('keeps the local day just after midnight', () => {
    expect(toDateOnly(new Date(2027, 0, 1, 0, 30))).toBe('2027-01-01')
  })

  it('returns an empty string for a missing or invalid date', () => {
    expect(toDateOnly(new Date('nonsense'))).toBe('')
    expect(formatDate(null)).toBe('')
  })

  it('shows API values without converting time zones', () => {
    expect(formatDate('2027-01-01T00:00:00')).toBe('2027-01-01')
    expect(formatDateTime('2027-01-01T23:45:10.123')).toBe('2027-01-01 23:45')
  })

  it('finds the first day of a month', () => {
    expect(firstDayOfMonth(new Date(2027, 2, 15))).toBe('2027-03-01')
  })
})
