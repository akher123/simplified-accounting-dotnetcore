import { describe, expect, it } from 'vitest'
import {
  billSchema,
  filterReceives,
  isEditable,
  reasonSchema,
  roundingGap,
  savedSelection,
  sumAmounts,
} from '../model/billRules'
import { receives } from './fakeBillApi'

const idsOf = (rows) => rows.map((row) => row.materialReceiveId)

describe('supplier bill rules', () => {
  it('lets only draft and returned bills be changed', () => {
    expect(['Draft', 'Returned', 'Submitted', 'Accepted', 'Rejected'].filter(isEditable)).toEqual(['Draft', 'Returned'])
  })

  it('needs a supplier and a date', () => {
    const result = billSchema.safeParse({ supplierId: '', billDate: '', remarks: '' })

    expect(result.error.issues.map((issue) => issue.message)).toEqual([
      'Supplier is required.',
      'Bill date is required.',
    ])
  })

  it('needs a reason to reject but not to return', () => {
    expect(reasonSchema(true).safeParse({ reason: '  ' }).success).toBe(false)
    expect(reasonSchema(false).safeParse({ reason: '' }).success).toBe(true)
  })

  it('adds amounts without floating point noise', () => {
    expect(sumAmounts([{ a: 0.1 }, { a: 0.2 }], 'a')).toBe(0.3)
  })

  it('spots a selection the database would refuse because of rounding', () => {
    const amounts = (...values) => values.map((lineTotal) => ({ lineTotal }))

    expect(roundingGap(amounts(0.125, 0.125))).toEqual({ lines: 0.26, total: 0.25 })
    expect(roundingGap(amounts(100.125, 250.25))).toBeNull()
    expect(roundingGap(amounts(1.005))).toBeNull()
  })

  it('reads the saved selection from the server rows', () => {
    const rows = [{ materialReceiveId: 1, isSelected: true }, { materialReceiveId: 2, isSelected: false }]

    expect([...savedSelection(rows)]).toEqual([1])
  })

  it('filters by text, by receive date and to the selection', () => {
    expect(idsOf(filterReceives(receives, { text: ' po-12 ' }, new Set()))).toEqual([12])
    expect(idsOf(filterReceives(receives, { from: '2026-12-05', to: '2026-12-15' }, new Set()))).toEqual([12, 21])
    expect(idsOf(filterReceives(receives, { selectedOnly: true }, new Set([13])))).toEqual([13])
  })

  it('does not apply a range that ends before it starts', () => {
    expect(filterReceives(receives, { from: '2026-12-20', to: '2026-12-01' }, new Set())).toHaveLength(4)
  })
})
