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
  // These two cover changes only: every signed-in user may open the lists.
  masterSetup: [ROLES.SYSTEM_ADMIN],
  materialReceive: [ROLES.BILL_PREPARER, ROLES.SYSTEM_ADMIN],
  voucherEntry: [ROLES.VOUCHER_CLERK, ROLES.ACCOUNT_MANAGER, ROLES.SYSTEM_ADMIN],
  // Adding, changing or removing the payment of a bill on a voucher.
  billPayment: [ROLES.ACCOUNT_MANAGER, ROLES.SYSTEM_ADMIN],
  supplierBills: [ROLES.BILL_PREPARER, ROLES.SYSTEM_ADMIN],
  billVerification: [ROLES.ACCOUNTANT_EXECUTIVE, ROLES.SYSTEM_ADMIN],
  // Nobody approves their own entry; the database refuses it.
  voucherApproval: [ROLES.ACCOUNTANT_SENIOR, ROLES.SYSTEM_ADMIN],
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
