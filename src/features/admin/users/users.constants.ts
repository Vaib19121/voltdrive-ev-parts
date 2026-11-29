import type { Role } from '@/app/config/constants'
import type { UserStatus } from './types/user-admin.types'

export const roleLabels: Record<Role, string> = {
  customer: 'Customer',
  admin: 'Admin',
  service_staff: 'Service staff',
  analyst: 'Analyst',
}

export const userStatusLabels: Record<UserStatus, string> = { active: 'Active', inactive: 'Deactivated' }
