import type { Role } from '@/app/config/constants'
import type { User } from '@/features/auth/types/auth.types'
import type { AdminOrderSummary } from '@/features/admin/orders/types/admin-order.types'
import type { ID, ISODateString } from '@/shared/types/common.types'

export const USER_STATUSES = ['active', 'inactive'] as const
export type UserStatus = (typeof USER_STATUSES)[number]

/** Admin view of a user. Never includes password hashes, tokens or other credentials. */
export interface AdminUser extends User {
  status: UserStatus
  lastLoginAt: ISODateString | null
  orderCount: number
  totalSpent: number
}

export interface AuditEntry {
  id: ID
  at: ISODateString
  actorId: ID
  actorName: string
  action: string
  targetType: 'user' | 'product' | 'order' | 'appointment'
  targetId: ID
  summary: string
}

export interface AdminUserDetail extends AdminUser {
  recentOrders: AdminOrderSummary[]
  audit: AuditEntry[]
}

export interface AdminUserFilters {
  q?: string
  role?: Role
  status?: UserStatus
  sort?: string
  page?: number
  pageSize?: number
}
