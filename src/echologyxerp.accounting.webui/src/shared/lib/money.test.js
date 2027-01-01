import { describe, expect, it } from 'vitest'
import { formatAmount, parseAmount } from './money'

describe('money helpers', () => {
  it('formats with separators and fixed decimals', () => {
    expect(formatAmount(1234567.5)).toBe('1,234,567.500')
    expect(formatAmount(10, 2)).toBe('10.00')
  })

  it('shows nothing for a missing value but keeps zero', () => {
    expect(formatAmount(null)).toBe('')
    expect(formatAmount('abc')).toBe('')
    expect(formatAmount(0)).toBe('0.000')
  })

  it('reads typed amounts', () => {
    expect(parseAmount('1,250.500')).toBe(1250.5)
    expect(parseAmount('')).toBe(0)
    expect(parseAmount('abc')).toBe(0)
  })
})
