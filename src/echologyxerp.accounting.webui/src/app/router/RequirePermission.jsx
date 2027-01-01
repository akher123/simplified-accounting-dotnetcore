import { useAuth } from '@/shared/auth'
import ForbiddenPage from './pages/ForbiddenPage'

export default function RequirePermission({ permission, children }) {
  const { can } = useAuth()
  return can(permission) ? children : <ForbiddenPage />
}
