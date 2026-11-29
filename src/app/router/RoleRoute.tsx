import { Outlet } from 'react-router'
import type { Role } from '@/app/config/constants'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { PermissionDenied } from '@/shared/components/PermissionDenied'

/**
 * Restricts a subtree to certain roles. Must sit inside <ProtectedRoute>.
 * This is a UX convenience only — the backend enforces the real authorization.
 */
export function RoleRoute({ allow }: { allow: Role[] }) {
  const { hasRole } = useAuth()
  return hasRole(...allow) ? <Outlet /> : <PermissionDenied />
}
