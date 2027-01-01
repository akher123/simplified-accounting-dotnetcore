import { DashboardPage } from '@/features/dashboard'
import { useAuth } from '@/shared/auth'
import { getVisibleNavigation } from '../config/navigation'

// Features cannot import from app, so the app hands the dashboard its tiles.
export default function DashboardRoute() {
  const { user } = useAuth()
  return <DashboardPage sections={getVisibleNavigation(user)} />
}
