import { http, HttpResponse } from 'msw'
import type {
  AdminOrder,
  AdminOrderSummary,
  UpdateOrderStatusPayload,
} from '@/features/admin/orders/types/admin-order.types'
import { FULFILLMENT_TRANSITIONS, fulfillmentStatusLabels } from '@/features/orders/orders.constants'
import { auditDb } from '@/mocks/audit-db'
import { commerceDb, type StoredOrder } from '@/mocks/commerce-db'
import { db } from '@/mocks/db'
import { api, apiError, compareBy, networkDelay, paginate, parseSort, requireRole } from './utils'

const ADMIN = ['admin']

function customerOf(order: StoredOrder) {
  const user = db.users.findById(order.userId)
  return { id: order.userId, name: user?.name ?? 'Deleted user', email: user?.email ?? '—' }
}

export function toAdminSummary(order: StoredOrder): AdminOrderSummary {
  const first = order.items[0]!
  return {
    id: order.id,
    createdAt: order.createdAt,
    pricing: order.pricing,
    paymentStatus: order.paymentStatus,
    fulfillmentStatus: order.fulfillmentStatus,
    paymentMethod: order.paymentMethod,
    itemCount: order.items.reduce((n, i) => n + i.quantity, 0),
    firstItemName: first.productName,
    firstItem: first,
    customer: customerOf(order),
  }
}

function toAdminOrder({ userId: _u, ...order }: StoredOrder): AdminOrder {
  return { ...order, customer: customerOf({ ...order, userId: _u }) }
}

export const adminOrdersHandlers = [
  http.get(api('/admin/orders'), async ({ request }) => {
    await networkDelay()
    const auth = requireRole(request, ADMIN)
    if ('error' in auth) return auth.error
    const url = new URL(request.url)
    const q = url.searchParams.get('q')?.trim().toLowerCase()
    const payment = url.searchParams.get('paymentStatus')
    const fulfillment = url.searchParams.get('fulfillmentStatus')
    const from = url.searchParams.get('from')
    const to = url.searchParams.get('to')
    const [field, dir] = parseSort(url.searchParams.get('sort'), ['createdAt', 'total', 'id'], ['createdAt', 'desc'])

    const rows = commerceDb.orders
      .all()
      .map(toAdminSummary)
      .filter(
        (o) =>
          (!q || [o.id, o.customer.name, o.customer.email].some((v) => v.toLowerCase().includes(q))) &&
          (!payment || o.paymentStatus === payment) &&
          (!fulfillment || o.fulfillmentStatus === fulfillment) &&
          (!from || o.createdAt.slice(0, 10) >= from) &&
          (!to || o.createdAt.slice(0, 10) <= to),
      )
      .sort(compareBy((o) => (field === 'total' ? o.pricing.total : field === 'id' ? o.id : o.createdAt), dir))

    return HttpResponse.json(paginate(rows, url))
  }),

  http.get(api('/admin/orders/:orderId'), async ({ request, params }) => {
    await networkDelay()
    const auth = requireRole(request, ADMIN)
    if ('error' in auth) return auth.error
    const order = commerceDb.orders.find(String(params.orderId))
    if (!order) return apiError(404, 'Order not found.')
    return HttpResponse.json(toAdminOrder(order))
  }),

  http.patch(api('/admin/orders/:orderId/status'), async ({ request, params }) => {
    await networkDelay()
    const auth = requireRole(request, ADMIN)
    if ('error' in auth) return auth.error
    const order = commerceDb.orders.find(String(params.orderId))
    if (!order) return apiError(404, 'Order not found.')
    const { status, note } = (await request.json()) as UpdateOrderStatusPayload

    // Explicit, validated transitions — the client can't set arbitrary states.
    if (!FULFILLMENT_TRANSITIONS[order.fulfillmentStatus].includes(status)) {
      return apiError(
        409,
        `Can’t move an order from “${fulfillmentStatusLabels[order.fulfillmentStatus]}” to “${fulfillmentStatusLabels[status] ?? status}”.`,
      )
    }
    if (status !== 'cancelled' && order.paymentStatus !== 'paid') {
      return apiError(409, 'This order hasn’t been paid yet, so it can’t be fulfilled.')
    }

    const now = new Date().toISOString()
    const previous = order.fulfillmentStatus
    order.fulfillmentStatus = status
    order.history.push({ type: 'fulfillment', status, at: now, note: note?.trim() || undefined })
    if (status === 'cancelled' && order.paymentStatus === 'paid') {
      // A real backend would issue the refund through the payment provider here.
      order.paymentStatus = 'refunded'
      order.history.push({ type: 'payment', status: 'refunded', at: now })
    }
    commerceDb.orders.save(order)
    auditDb.record({
      actorId: auth.user.id,
      actorName: auth.user.name,
      action: 'order.status',
      targetType: 'order',
      targetId: order.id,
      summary: `${fulfillmentStatusLabels[previous]} → ${fulfillmentStatusLabels[status]}`,
    })
    return HttpResponse.json(toAdminOrder(order))
  }),
]
