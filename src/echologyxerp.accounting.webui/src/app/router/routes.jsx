import { lazy } from 'react'
import { LoginPage } from '@/features/auth'
import { navigationItems } from '../config/navigation'
import AppLayout from '../layouts/AppLayout'
import DashboardRoute from './DashboardRoute'
import ProtectedRoute from './ProtectedRoute'
import RequirePermission from './RequirePermission'
import ComingSoonPage from './pages/ComingSoonPage'
import NotFoundPage from './pages/NotFoundPage'
import RouteErrorPage from './pages/RouteErrorPage'

// Each screen is downloaded when it is first opened. AppLayout shows the waiting state.
const page = (load, name) => lazy(async () => ({ default: (await load())[name] }))

const chartOfAccounts = () => import('@/features/chart-of-accounts')
const materialReceives = () => import('@/features/material-receives')
const reports = () => import('@/features/reports')
const supplierBills = () => import('@/features/supplier-bills')
const vouchers = () => import('@/features/vouchers')

const MaterialReceiveEditorPage = page(materialReceives, 'MaterialReceiveEditorPage')
const SupplierBillEditorPage = page(supplierBills, 'SupplierBillEditorPage')
const BillReviewPage = page(supplierBills, 'BillReviewPage')
const VoucherEditorPage = page(vouchers, 'VoucherEditorPage')
const VoucherReviewPage = page(vouchers, 'VoucherReviewPage')

// Register each finished feature page here, keyed by its navigation id.
const pages = {
  'chart-of-accounts': page(chartOfAccounts, 'ChartOfAccountsPage'),
  companies: page(() => import('@/features/companies'), 'CompaniesPage'),
  suppliers: page(() => import('@/features/suppliers'), 'SuppliersPage'),
  'voucher-types': page(() => import('@/features/voucher-types'), 'VoucherTypesPage'),
  currencies: page(() => import('@/features/currencies'), 'CurrenciesPage'),
  'payment-modes': page(() => import('@/features/payment-modes'), 'PaymentModesPage'),
  'voucher-payment-mapping': page(() => import('@/features/voucher-type-payment-modes'), 'VoucherPaymentMappingPage'),
  users: page(() => import('@/features/users'), 'UsersPage'),
  'cost-centers': page(() => import('@/features/cost-centers'), 'CostCentersPage'),
  'material-receives': page(materialReceives, 'MaterialReceivesPage'),
  'supplier-bills': page(supplierBills, 'SupplierBillsPage'),
  'bill-verification': page(supplierBills, 'BillVerificationPage'),
  vouchers: page(vouchers, 'VouchersPage'),
  'voucher-approval': page(vouchers, 'VoucherApprovalPage'),
  'supplier-ledger': page(reports, 'SupplierLedgerPage'),
  'ap-aging': page(reports, 'ApAgingPage'),
  'general-ledger': page(reports, 'GeneralLedgerPage'),
  'trial-balance': page(reports, 'TrialBalancePage'),
  'payment-register': page(reports, 'PaymentRegisterPage'),
}

// Screens that open from a list. `permission` is what it takes to use the screen.
const documentScreens = [
  {
    paths: ['/material-receives/new', '/material-receives/:id'],
    title: 'Material receive',
    permission: 'materialReceive',
    Page: MaterialReceiveEditorPage,
  },
  {
    paths: ['/supplier-bills/new', '/supplier-bills/:id'],
    title: 'Supplier bill',
    permission: 'supplierBills',
    Page: SupplierBillEditorPage,
  },
  { paths: ['/bill-verification/:id'], title: 'Bill verification', permission: 'billVerification', Page: BillReviewPage },
  { paths: ['/vouchers/new'], title: 'Voucher', permission: 'voucherEntry', Page: VoucherEditorPage },
  // Open to everyone: the page only shows the voucher to those who cannot change it.
  { paths: ['/vouchers/:id'], title: 'Voucher', Page: VoucherEditorPage },
  { paths: ['/voucher-approval/:id'], title: 'Voucher review', permission: 'voucherApproval', Page: VoucherReviewPage },
]

const documentRoutes = documentScreens.flatMap(({ paths, title, permission, Page }) =>
  paths.map((path) => ({
    path,
    handle: { title },
    element: (
      <RequirePermission permission={permission}>
        <Page />
      </RequirePermission>
    ),
  })),
)

const featureRoutes = navigationItems.map(({ id, path, label, permission }) => {
  const Page = pages[id]

  return {
    path,
    handle: { title: label },
    element: (
      <RequirePermission permission={permission}>
        {Page ? <Page /> : <ComingSoonPage title={label} />}
      </RequirePermission>
    ),
  }
})

export const routes = [
  {
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/login', element: <LoginPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                // A screen that fails is replaced on its own; the menu stays usable.
                errorElement: <RouteErrorPage />,
                children: [
                  { path: '/', handle: { title: 'Dashboard' }, element: <DashboardRoute /> },
                  ...featureRoutes,
                  ...documentRoutes,
                  { path: '*', handle: { title: 'Page not found' }, element: <NotFoundPage /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]
