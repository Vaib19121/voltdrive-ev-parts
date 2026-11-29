import { Navigate, Outlet } from 'react-router'
import { adminSections, getDefaultAdminPath } from '@/app/config/admin-nav'
import { useAuth } from '@/features/auth/hooks/useAuth'

/** `/admin` itself: admins see the dashboard, other staff go to their first permitted section. */
export function AdminIndexGate() {
  const { user, hasRole } = useAuth()
  if (!user) return null
  if (!hasRole(...adminSections.dashboard.roles)) return <Navigate to={getDefaultAdminPath(user.role)} replace />
  return <Outlet />
}
