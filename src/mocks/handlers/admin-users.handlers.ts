import { http, HttpResponse } from 'msw'
import { ROLES, type Role } from '@/app/config/constants'
import type { AdminUser, AdminUserDetail, UserStatus } from '@/features/admin/users/types/user-admin.types'
import { auditDb } from '@/mocks/audit-db'
import { commerceDb } from '@/mocks/commerce-db'
import { db, type MockUserRecord, toPublicUser } from '@/mocks/db'
import { toAdminSummary } from './admin-orders.handlers'
import { api, apiError, compareBy, networkDelay, paginate, parseSort, requireRole } from './utils'

const ADMIN = ['admin']
const roleLabel: Record<Role, string> = { customer: 'Customer', admin: 'Admin', service_staff: 'Service staff', analyst: 'Analyst' }

function toAdminUser(record: MockUserRecord): AdminUser {
  const orders = commerceDb.orders.all().filter((o) => o.userId === record.id)
  return {
    ...toPublicUser(record),
    status: record.status,
    lastLoginAt: record.lastLoginAt ?? null,
    orderCount: orders.length,
    totalSpent: orders.filter((o) => o.paymentStatus === 'paid').reduce((sum, o) => sum + o.pricing.total, 0),
  }
}

function toDetail(record: MockUserRecord): AdminUserDetail {
  return {
    ...toAdminUser(record),
    recentOrders: commerceDb.orders.forUser(record.id).slice(0, 5).map(toAdminSummary),
    audit: auditDb.forTarget('user', record.id),
  }
}

export const adminUsersHandlers = [
  http.get(api('/admin/users'), async ({ request }) => {
    await networkDelay()
    const auth = requireRole(request, ADMIN)
    if ('error' in auth) return auth.error
    const url = new URL(request.url)
    const q = url.searchParams.get('q')?.trim().toLowerCase()
    const role = url.searchParams.get('role')
    const status = url.searchParams.get('status')
    const [field, dir] = parseSort(url.searchParams.get('sort'), ['name', 'createdAt', 'totalSpent', 'orderCount'], ['createdAt', 'desc'])

    const rows = db.users
      .all()
      .map(toAdminUser)
      .filter(
        (u) =>
          (!q || [u.name, u.email, u.phone ?? ''].some((v) => v.toLowerCase().includes(q))) &&
          (!role || u.role === role) &&
          (!status || u.status === status),
      )
      .sort(compareBy((u) => (field === 'name' ? u.name : field === 'createdAt' ? u.createdAt : u[field as 'totalSpent' | 'orderCount']), dir))

    return HttpResponse.json(paginate(rows, url))
  }),

  http.get(api('/admin/users/:userId'), async ({ request, params }) => {
    await networkDelay()
    const auth = requireRole(request, ADMIN)
    if ('error' in auth) return auth.error
    const record = db.users.findById(String(params.userId))
    if (!record) return apiError(404, 'User not found.')
    return HttpResponse.json(toDetail(record))
  }),

  http.patch(api('/admin/users/:userId/status'), async ({ request, params }) => {
    await networkDelay()
    const auth = requireRole(request, ADMIN)
    if ('error' in auth) return auth.error
    const record = db.users.findById(String(params.userId))
    if (!record) return apiError(404, 'User not found.')
    if (record.id === auth.user.id) return apiError(409, 'You can’t deactivate your own account.')
    const { status } = (await request.json()) as { status: UserStatus }
    if (status !== 'active' && status !== 'inactive') return apiError(422, 'Invalid status.')
    if (status === record.status) return HttpResponse.json(toDetail(record))

    const updated = db.users.update(record.id, { status })!
    // Deactivation signs the user out everywhere.
    if (status === 'inactive' && db.refreshSession.get() === record.id) db.refreshSession.set(null)
    auditDb.record({
      actorId: auth.user.id,
      actorName: auth.user.name,
      action: 'user.status',
      targetType: 'user',
      targetId: record.id,
      summary: status === 'active' ? 'Reactivated account' : 'Deactivated account',
    })
    return HttpResponse.json(toDetail(updated))
  }),

  http.patch(api('/admin/users/:userId/role'), async ({ request, params }) => {
    await networkDelay()
    const auth = requireRole(request, ADMIN)
    if ('error' in auth) return auth.error
    const record = db.users.findById(String(params.userId))
    if (!record) return apiError(404, 'User not found.')
    if (record.id === auth.user.id) return apiError(409, 'You can’t change your own role.')
    const { role } = (await request.json()) as { role: Role }
    if (!Object.values(ROLES).includes(role)) return apiError(422, 'Invalid role.')
    if (role === record.role) return HttpResponse.json(toDetail(record))

    const previous = record.role
    const updated = db.users.update(record.id, { role })!
    auditDb.record({
      actorId: auth.user.id,
      actorName: auth.user.name,
      action: 'user.role',
      targetType: 'user',
      targetId: record.id,
      summary: `Role changed from ${roleLabel[previous]} to ${roleLabel[role]}`,
    })
    return HttpResponse.json(toDetail(updated))
  }),
]
