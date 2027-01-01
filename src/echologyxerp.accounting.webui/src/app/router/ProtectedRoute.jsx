import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/shared/auth'

export default function ProtectedRoute() {
  const { isAuthenticated, endReason } = useAuth()
  const { pathname, search, hash } = useLocation()

  if (isAuthenticated) return <Outlet />

  // After a deliberate sign-out the next person should start at the dashboard, not on this page.
  const state = endReason === 'signed-out' ? undefined : { from: { pathname, search, hash } }
  return <Navigate to="/login" replace state={state} />
}
