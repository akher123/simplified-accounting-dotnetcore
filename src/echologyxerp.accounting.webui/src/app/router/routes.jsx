import { LoginPage } from '@/features/auth'
import { CurrenciesPage } from '@/features/currencies'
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
  currencies: CurrenciesPage,
}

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
              { path: '*', handle: { title: 'Page not found' }, element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]
