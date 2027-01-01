// The single source for the sidebar, the dashboard tiles and the guarded routes.
// `permission` is a key of PERMISSIONS; items without one are open to every signed-in user.
import { canAccess } from '@/shared/auth'

const item = (id, path, label, icon, description, extra) => ({ id, path, label, icon, description, ...extra })

export const navigation = [
  {
    id: 'master-setup',
    label: 'Master setup',
    tone: 'master',
    defaultExpanded: true,
    items: [
      item('companies', '/companies', 'Companies', 'Co', 'Legal entities and organization master data.'),
      item('chart-of-accounts', '/chart-of-accounts', 'Chart of accounts', 'GL', 'Main groups, map classes, and GL heads.'),
      item('suppliers', '/suppliers', 'Suppliers', 'Sp', 'Vendor directory for bills and payables.'),
      item('voucher-types', '/voucher-types', 'Voucher types', 'VT', 'Payment, receipt, and journal categories.'),
      item('currencies', '/currencies', 'Currencies', 'Cy', 'Codes and exchange rates per company.'),
      item('payment-modes', '/payment-modes', 'Payment modes', 'Pm', 'Cash, cheque, bank, and other methods.'),
      item('voucher-payment-mapping', '/voucher-payment-mapping', 'Voucher payment mapping', 'Vm', 'Payment modes allowed per voucher type.'),
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    tone: 'operations',
    defaultExpanded: false,
    items: [
      item('material-receives', '/material-receives', 'Material receive', 'MR', 'MRR receipts and inventory lines.'),
      item('supplier-bills', '/supplier-bills', 'Supplier bills', 'SB', 'Create and submit bills from MRRs.', {
        permission: 'supplierBills',
      }),
      item('bill-verification', '/bill-verification', 'Bill verification', 'BV', 'Review bills and create BV vouchers.', {
        permission: 'billVerification',
      }),
      item('vouchers', '/vouchers', 'Accounting vouchers', 'VP', 'Create and edit accounting vouchers.', {
        tileTitle: 'Voucher posting',
      }),
      item('voucher-approval', '/voucher-approval', 'Voucher approval', 'VA', 'Approve or reject submitted vouchers.', {
        permission: 'voucherApproval',
      }),
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    tone: 'reports',
    defaultExpanded: false,
    items: [
      item('supplier-ledger', '/reports/supplier-ledger', 'Supplier ledger', 'SL', 'Supplier statement by account and period.'),
      item('ap-aging', '/reports/ap-aging', 'AP aging', 'AG', 'Accounts payable aging by supplier.'),
      item('general-ledger', '/reports/general-ledger', 'General ledger', 'LG', 'Account activity for a date range.'),
      item('trial-balance', '/reports/trial-balance', 'Trial balance', 'TB', 'Balances for a selected period.'),
      item('payment-register', '/reports/payment-register', 'Payment register', 'PR', 'Approved CP, BP, and LCP payments.'),
    ],
  },
  {
    id: 'administration',
    label: 'Administration',
    tone: 'admin',
    defaultExpanded: false,
    items: [
      item('users', '/users', 'Users', 'Us', 'Accounts, roles, and company access.', { permission: 'users' }),
      item('cost-centers', '/cost-centers', 'Cost centers', 'CC', 'Centers and groups per company.', {
        permission: 'costCenters',
      }),
    ],
  },
]

export const navigationItems = navigation.flatMap((section) => section.items)

/** Whether the page at `pathname` belongs to one of the menu entries of `section`. */
export const holdsPath = (section, pathname) =>
  section.items.some((entry) => pathname === entry.path || pathname.startsWith(`${entry.path}/`))

export function getVisibleNavigation(user) {
  return navigation
    .map((section) => ({ ...section, items: section.items.filter((entry) => canAccess(user, entry.permission)) }))
    .filter((section) => section.items.length > 0)
}
