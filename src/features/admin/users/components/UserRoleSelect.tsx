import { ROLES, type Role } from '@/app/config/constants'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { useSetUserRole } from '../hooks/useAdminUsers'
import type { AdminUserDetail } from '../types/user-admin.types'
import { roleLabels } from '../users.constants'

export function UserRoleSelect({ user, disabled }: { user: AdminUserDetail; disabled?: boolean }) {
  const setRole = useSetUserRole()
  return (
    <Select
      value={user.role}
      disabled={disabled || setRole.isPending}
      onValueChange={(role) => setRole.mutate({ userId: user.id, role: role as Role })}
    >
      <SelectTrigger id="user-role" className="w-48" aria-label="Role">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.values(ROLES).map((role) => (
          <SelectItem key={role} value={role}>
            {roleLabels[role]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
