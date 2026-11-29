import { http, HttpResponse } from 'msw'
import { type AddToCartPayload, MAX_LINE_QUANTITY } from '@/features/cart/types/cart.types'
import { commerceDb } from '@/mocks/commerce-db'
import { buildCart, PROMO_CODES, promoMinimumMessage } from '@/mocks/pricing'
import { productsDb } from '@/mocks/products-db'
import { api, apiError, getAuthUser, networkDelay } from './utils'

const unauthorized = () => apiError(401, 'Please sign in to use your cart.')

export const cartHandlers = [
  http.get(api('/cart'), async ({ request }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return unauthorized()
    return HttpResponse.json(buildCart(commerceDb.carts.get(user.id)))
  }),

  http.post(api('/cart/items'), async ({ request }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return unauthorized()
    const body = (await request.json()) as AddToCartPayload
    const product = productsDb.findPublished(body.productId)
    if (!product) return apiError(422, 'That product is not available.')
    if (product.availability === 'out_of_stock') return apiError(409, `${product.name} is out of stock.`)

    const cart = commerceDb.carts.get(user.id)
    const existing = cart.lines.find((l) => l.productId === body.productId)
    const quantity = (existing?.quantity ?? 0) + Math.max(1, Math.floor(body.quantity || 1))
    if (quantity > MAX_LINE_QUANTITY) return apiError(422, `You can order up to ${MAX_LINE_QUANTITY} of this item.`)
    const lines = existing
      ? cart.lines.map((l) => (l === existing ? { ...l, quantity } : l))
      : [...cart.lines, { id: `line_${crypto.randomUUID().slice(0, 8)}`, productId: product.id, quantity }]
    commerceDb.carts.save(user.id, { ...cart, lines })
    return HttpResponse.json(buildCart({ ...cart, lines }))
  }),

  http.patch(api('/cart/items/:lineId'), async ({ request, params }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return unauthorized()
    const { quantity } = (await request.json()) as { quantity: number }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_LINE_QUANTITY) {
      return apiError(422, `Quantity must be between 1 and ${MAX_LINE_QUANTITY}.`)
    }
    const cart = commerceDb.carts.get(user.id)
    if (!cart.lines.some((l) => l.id === params.lineId)) return apiError(404, 'That item is no longer in your cart.')
    const lines = cart.lines.map((l) => (l.id === params.lineId ? { ...l, quantity } : l))
    commerceDb.carts.save(user.id, { ...cart, lines })
    return HttpResponse.json(buildCart({ ...cart, lines }))
  }),

  http.delete(api('/cart/items/:lineId'), async ({ request, params }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return unauthorized()
    const cart = commerceDb.carts.get(user.id)
    const next = { ...cart, lines: cart.lines.filter((l) => l.id !== params.lineId) }
    if (!next.lines.length) next.promoCode = null
    commerceDb.carts.save(user.id, next)
    return HttpResponse.json(buildCart(next))
  }),

  http.put(api('/cart/promo'), async ({ request }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return unauthorized()
    const code = String(((await request.json()) as { code?: string }).code ?? '').trim().toUpperCase()
    if (!PROMO_CODES[code]) return apiError(422, 'That promo code is invalid or has expired.', { code: 'Invalid promo code.' })
    const cart = commerceDb.carts.get(user.id)
    if (!cart.lines.length) return apiError(422, 'Add an item before applying a promo code.')
    if (buildCart(cart).pricing.subtotal < PROMO_CODES[code]!.minSubtotal) {
      return apiError(422, promoMinimumMessage(code), { code: 'Cart subtotal is below this code’s minimum.' })
    }
    const next = { ...cart, promoCode: code }
    commerceDb.carts.save(user.id, next)
    return HttpResponse.json(buildCart(next))
  }),

  http.delete(api('/cart/promo'), async ({ request }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return unauthorized()
    const next = { ...commerceDb.carts.get(user.id), promoCode: null }
    commerceDb.carts.save(user.id, next)
    return HttpResponse.json(buildCart(next))
  }),
]
