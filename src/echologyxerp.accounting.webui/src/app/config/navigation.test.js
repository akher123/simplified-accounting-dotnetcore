import { describe, expect, it } from 'vitest'
import { canAccess, ROLES } from '@/shared/auth'
import { getVisibleNavigation, navigationItems } from './navigation'

// Written out in full on purpose: this is the access table agreed for the application.
const everyone = [
  'companies',
  'chart-of-accounts',
  'suppliers',
  'voucher-types',
  'currencies',
  'payment-modes',
  'voucher-payment-mapping',
  'material-receives',
  'vouchers',
  'supplier-ledger',
  'ap-aging',
  'general-ledger',
  'trial-balance',
  'payment-register',
]

const extras = {
  [ROLES.SYSTEM_ADMIN]: ['supplier-bills', 'bill-verification', 'voucher-approval', 'users', 'cost-centers'],
  [ROLES.BILL_PREPARER]: ['supplier-bills'],
  [ROLES.ACCOUNTANT_EXECUTIVE]: ['bill-verification'],
  [ROLES.VOUCHER_CLERK]: [],
  [ROLES.ACCOUNTANT_SENIOR]: ['voucher-approval'],
  [ROLES.ACCOUNT_MANAGER]: [],
}

const visibleIds = (roleCode) =>
  getVisibleNavigation({ roleCode }).flatMap((section) => section.items.map((item) => item.id))

describe('navigation permissions', () => {
  it.each(Object.entries(extras))('shows %s only its own menu items', (roleCode, additional) => {
    expect(visibleIds(roleCode).sort()).toEqual([...everyone, ...additional].sort())
  })

  it('drops a section with nothing in it', () => {
    const labels = getVisibleNavigation({ roleCode: ROLES.VOUCHER_CLERK }).map((section) => section.label)

    expect(labels).toEqual(['Master setup', 'Operations', 'Reports'])
  })

  it('shows nothing without a user', () => {
    expect(getVisibleNavigation(null)).toEqual([])
  })

  it('denies an unknown permission', () => {
    expect(canAccess({ roleCode: ROLES.SYSTEM_ADMIN }, 'typo')).toBe(false)
  })

  it('has unique ids and paths', () => {
    expect(new Set(navigationItems.map((item) => item.id)).size).toBe(navigationItems.length)
    expect(new Set(navigationItems.map((item) => item.path)).size).toBe(navigationItems.length)
  })
})
