// Mirrors the API's RoleGroups. This only shapes the UI; the API is what enforces access.

export const ROLES = Object.freeze({
  SYSTEM_ADMIN: 'SYS_ADMIN',
  BILL_PREPARER: 'BILL_PREPARER',
  ACCOUNTANT_EXECUTIVE: 'ACCT_EXEC',
  VOUCHER_CLERK: 'VOUCHER_CLERK',
  ACCOUNTANT_SENIOR: 'ACCT_SENIOR',
  ACCOUNT_MANAGER: 'ACCT_MANAGER',
})

export const PERMISSIONS = Object.freeze({
  users: [ROLES.SYSTEM_ADMIN],
  costCenters: [ROLES.SYSTEM_ADMIN],
  supplierBills: [ROLES.BILL_PREPARER, ROLES.SYSTEM_ADMIN],
  billVerification: [ROLES.ACCOUNTANT_EXECUTIVE, ROLES.SYSTEM_ADMIN],
  // The system administrator is deliberately left out.
  voucherApproval: [ROLES.ACCOUNTANT_SENIOR],
})

/**
 * @param {{ roleCode: string } | null} user
 * @param {keyof typeof PERMISSIONS} [permission] Omit for anything open to every signed-in user.
 */
export function canAccess(user, permission) {
  if (!user) return false
  if (!permission) return true
  // An unknown permission name grants nothing.
  return PERMISSIONS[permission]?.includes(user.roleCode) ?? false
}
