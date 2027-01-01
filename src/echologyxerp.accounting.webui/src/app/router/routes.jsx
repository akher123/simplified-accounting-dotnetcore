import { LoginPage } from '@/features/auth'
import { ChartOfAccountsPage } from '@/features/chart-of-accounts'
import { CompaniesPage } from '@/features/companies'
import { CostCentersPage } from '@/features/cost-centers'
import { CurrenciesPage } from '@/features/currencies'
import { MaterialReceiveEditorPage, MaterialReceivesPage } from '@/features/material-receives'
import { PaymentModesPage } from '@/features/payment-modes'
import {
  BillReviewPage,
  BillVerificationPage,
  SupplierBillEditorPage,
  SupplierBillsPage,
} from '@/features/supplier-bills'
import { SuppliersPage } from '@/features/suppliers'
import { UsersPage } from '@/features/users'
import { VoucherPaymentMappingPage } from '@/features/voucher-type-payment-modes'
import { VoucherTypesPage } from '@/features/voucher-types'
import {
  VoucherApprovalPage,
  VoucherEditorPage,
  VoucherReviewPage,
  VouchersPage,
} from '@/features/vouchers'
import { navigationItems } from '../config/navigation'
import AppLayout from '../layouts/AppLayout'
import DashboardRoute from './DashboardRoute'
import ProtectedRoute from './ProtectedRoute'
import RequirePermission from './RequirePermission'
import ComingSoonPage from './pages/ComingSoonPage'
import NotFoundPage from './pages/NotFoundPage'
import RouteErrorPage from './pages/RouteErrorPage'

// Register each finished feature page here, keyed by its navigation id.
const pages = {
  'chart-of-accounts': ChartOfAccountsPage,
  companies: CompaniesPage,
  suppliers: SuppliersPage,
  'voucher-types': VoucherTypesPage,
  currencies: CurrenciesPage,
  'payment-modes': PaymentModesPage,
  'voucher-payment-mapping': VoucherPaymentMappingPage,
  users: UsersPage,
  'cost-centers': CostCentersPage,
  'material-receives': MaterialReceivesPage,
  'supplier-bills': SupplierBillsPage,
  'bill-verification': BillVerificationPage,
  vouchers: VouchersPage,
  'voucher-approval': VoucherApprovalPage,
}

// Screens that open from a list. `permission` is that of the menu entry they belong to.
const documentScreens = [
  { paths: ['/material-receives/new', '/material-receives/:id'], title: 'Material receive', Page: MaterialReceiveEditorPage },
  {
    paths: ['/supplier-bills/new', '/supplier-bills/:id'],
    title: 'Supplier bill',
    permission: 'supplierBills',
    Page: SupplierBillEditorPage,
  },
  { paths: ['/bill-verification/:id'], title: 'Bill verification', permission: 'billVerification', Page: BillReviewPage },
  { paths: ['/vouchers/new', '/vouchers/:id'], title: 'Voucher', Page: VoucherEditorPage },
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
]
