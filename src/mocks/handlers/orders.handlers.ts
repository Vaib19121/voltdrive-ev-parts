import { http, HttpResponse } from 'msw'
import type { CreateOrderPayload, Order, OrderSummary } from '@/features/orders/types/order.types'
import { PAYMENT_METHODS } from '@/features/orders/types/order.types'
import { commerceDb, type StoredOrder } from '@/mocks/commerce-db'
import { buildCart } from '@/mocks/pricing'
import type { Paginated } from '@/shared/types/api.types'
import { api, apiError, getAuthUser, networkDelay } from './utils'

const toPublic = ({ userId: _userId, ...order }: StoredOrder): Order => order

function toSummary(order: StoredOrder): OrderSummary {
  const first = order.items[0]!
  return {
    id: order.id,
    createdAt: order.createdAt,
    pricing: order.pricing,
    paymentStatus: order.paymentStatus,
    fulfillmentStatus: order.fulfillmentStatus,
    itemCount: order.items.reduce((n, i) => n + i.quantity, 0),
    firstItemName: first.productName,
    firstItem: first,
  }
}

const newSession = () => `pay_${crypto.randomUUID().slice(0, 12)}`

function isValidAddress(a: CreateOrderPayload['shippingAddress'] | undefined) {
  return !!a && !!a.fullName?.trim() && /^\d{6}$/.test(a.pincode ?? '') && !!a.line1?.trim() && !!a.city?.trim() && !!a.state?.trim() && !!a.phone?.trim()
}

export const ordersHandlers = [
  http.post(api('/orders'), async ({ request }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return apiError(401, 'Please sign in to place an order.')

    const idempotencyKey = request.headers.get('Idempotency-Key')
    const previousId = idempotencyKey ? commerceDb.idempotency.get(idempotencyKey) : undefined
    const previous = previousId ? commerceDb.orders.find(previousId) : undefined
    if (previous) {
      return HttpResponse.json({
        order: toPublic(previous),
        payment: { sessionId: previous.paymentSessionId, amount: previous.pricing.total, currency: previous.pricing.currency },
      })
    }

    const body = (await request.json()) as CreateOrderPayload
    if (!isValidAddress(body.shippingAddress)) return apiError(422, 'Please provide a complete delivery address.')
    if (!PAYMENT_METHODS.includes(body.paymentMethod)) return apiError(422, 'Please choose a payment method.')

    // Re-price on the server; never trust totals from the client.
    const cart = buildCart(commerceDb.carts.get(user.id))
    if (!cart.items.length) return apiError(422, 'Your cart is empty.')
    if (cart.items.some((i) => i.availability === 'out_of_stock')) {
      return apiError(409, 'Some items in your cart are out of stock. Review your cart and try again.')
    }
    if (cart.version !== body.cartVersion) {
      return apiError(409, 'Prices or items in your cart changed. Please review the updated total and confirm again.', {
        cart: 'stale',
      })
    }

    const now = new Date().toISOString()
    const order: StoredOrder = {
      id: commerceDb.orders.nextId(),
      userId: user.id,
      createdAt: now,
      items: cart.items.map(({ availability: _a, ...line }) => line),
      pricing: cart.pricing,
      promoCode: cart.promoCode,
      shippingAddress: body.shippingAddress,
      paymentMethod: body.paymentMethod,
      paymentStatus: 'pending',
      fulfillmentStatus: 'placed',
      history: [
        { type: 'fulfillment', status: 'placed', at: now },
        { type: 'payment', status: 'pending', at: now },
      ],
      paymentSessionId: newSession(),
    }
    commerceDb.orders.save(order)
    if (idempotencyKey) commerceDb.idempotency.set(idempotencyKey, order.id)

    return HttpResponse.json(
      { order: toPublic(order), payment: { sessionId: order.paymentSessionId, amount: order.pricing.total, currency: order.pricing.currency } },
      { status: 201 },
    )
  }),

  /**
   * Stands in for the payment provider's hosted page + its webhook to our backend.
   * The webhook — not the browser — is what marks the order paid.
   */
  http.post(api('/payments/:sessionId/simulate'), async ({ request, params }) => {
    await networkDelay()
    const { outcome } = (await request.json()) as { outcome: 'success' | 'failure' }
    const order = commerceDb.orders.findBySession(String(params.sessionId))
    if (!order || order.paymentStatus === 'paid') return apiError(404, 'Payment session not found or already completed.')

    const now = new Date().toISOString()
    if (outcome === 'success') {
      order.paymentStatus = 'paid'
      order.fulfillmentStatus = 'processing'
      order.paymentSessionId = null
      order.history.push({ type: 'payment', status: 'paid', at: now }, { type: 'fulfillment', status: 'processing', at: now })
      commerceDb.carts.clear(order.userId)
    } else {
      order.paymentStatus = 'failed'
      order.history.push({ type: 'payment', status: 'failed', at: now, note: 'Payment was declined by the bank' })
    }
    commerceDb.orders.save(order)
    return new HttpResponse(null, { status: 204 })
  }),

  http.post(api('/orders/:orderId/payment'), async ({ request, params }) => {
    await networkDelay()
    const user = getAuthUser(request)
    const order = commerceDb.orders.find(String(params.orderId))
    if (!user || !order || order.userId !== user.id) return apiError(404, 'Order not found.')
    if (order.paymentStatus === 'paid' || order.fulfillmentStatus === 'cancelled') {
      return apiError(409, 'This order does not need payment.')
    }
    order.paymentSessionId = newSession()
    order.paymentStatus = 'pending'
    order.history.push({ type: 'payment', status: 'pending', at: new Date().toISOString(), note: 'Payment retried' })
    commerceDb.orders.save(order)
    return HttpResponse.json({ sessionId: order.paymentSessionId, amount: order.pricing.total, currency: order.pricing.currency })
  }),

  http.get(api('/orders/:orderId'), async ({ request, params }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return apiError(401, 'Not authenticated.')
    const order = commerceDb.orders.find(String(params.orderId))
    // 404 (not 403) for other users' orders so ids can't be probed.
    if (!order || order.userId !== user.id) return apiError(404, 'Order not found.')
    return HttpResponse.json(toPublic(order))
  }),

  http.get(api('/users/me/orders'), async ({ request }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return apiError(401, 'Not authenticated.')
    const url = new URL(request.url)
    const page = Math.max(1, Number(url.searchParams.get('page')) || 1)
    const pageSize = Math.min(20, Math.max(1, Number(url.searchParams.get('pageSize')) || 5))
    const all = commerceDb.orders.forUser(user.id)
    const body: Paginated<OrderSummary> = {
      items: all.slice((page - 1) * pageSize, page * pageSize).map(toSummary),
      page,
      pageSize,
      total: all.length,
    }
    return HttpResponse.json(body)
  }),
]
