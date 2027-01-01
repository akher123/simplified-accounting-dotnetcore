import { describe, expect, it } from 'vitest'
import { itemLabel, searchItems } from '../model/itemSearch'
import { lineSchema, receiptSchema, toSaveRequest } from '../model/materialReceiveSchema'

const messages = (result) => result.error?.issues.map((issue) => issue.message) ?? []

describe('lineSchema', () => {
  const parse = (values) => lineSchema.safeParse({ itemId: 1, quantity: '2', rate: '3', ...values })

  it('reads typed amounts, including thousands separators and a free item', () => {
    expect(parse({ quantity: ' 1,250.5 ', rate: '0' }).data).toEqual({ itemId: 1, quantity: 1250.5, rate: 0 })
  })

  it.each([
    [{ itemId: 0 }, 'Select an item from the list.'],
    [{ quantity: '' }, 'Enter a valid quantity.'],
    [{ quantity: '0' }, 'Quantity must be greater than zero.'],
    [{ quantity: '-1' }, 'Use up to 9 digits and 3 decimals for the quantity.'],
    [{ quantity: '1.2345' }, 'Use up to 9 digits and 3 decimals for the quantity.'],
    [{ rate: '' }, 'Enter a valid rate.'],
    [{ rate: 'ten' }, 'Use up to 9 digits and 3 decimals for the rate.'],
    [{ quantity: '999999999', rate: '999999' }, 'The amount is too large.'],
  ])('refuses %o', (values, message) => {
    expect(messages(parse(values))).toContain(message)
  })
})

describe('receipt rules', () => {
  const values = {
    poNo: ' PO-1 ',
    supplierId: '3',
    receiveNo: 'R-1',
    receiveDate: '2027-01-01',
    billNo: '',
    billDate: '',
    accountId: '18',
    remarks: '  ',
  }

  it('sends numbers for the choices and null for what was left blank', () => {
    expect(toSaveRequest(0, '00000001', receiptSchema.parse(values))).toEqual({
      materialReceiveId: 0,
      mrrNo: '00000001',
      poNo: 'PO-1',
      supplierId: 3,
      receiveNo: 'R-1',
      receiveDate: '2027-01-01',
      billNo: null,
      billDate: null,
      accountId: 18,
      remarks: null,
    })
  })

  it('has the messages of the old page', () => {
    const empty = { ...values, poNo: '', supplierId: '', receiveNo: '', receiveDate: '', accountId: '' }

    expect(messages(receiptSchema.safeParse(empty))).toEqual([
      'PO number is required.',
      'Supplier is required.',
      'Receive number is required.',
      'Receive date is required.',
      'Inventory account is required.',
    ])
  })
})

describe('item search', () => {
  const list = Array.from({ length: 30 }, (_, index) => ({
    itemId: index,
    itemCode: `C-${index}`,
    itemName: index === 29 ? 'Zipper' : 'Button',
  }))

  it('finds by code, name or label and stops at 12', () => {
    expect(searchItems(list, 'button')).toHaveLength(12)
    expect(searchItems(list, 'C-29').map((item) => item.itemName)).toEqual(['Zipper'])
    expect(searchItems(list, 'c-29 to zip')).toHaveLength(1)
    expect(searchItems(list, '  ')).toEqual([])
    expect(itemLabel(list[29])).toBe('C-29 to Zipper')
  })
})
