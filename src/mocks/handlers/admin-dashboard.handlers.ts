import { http, HttpResponse } from 'msw'
import type { DashboardData } from '@/features/admin/dashboard/types/dashboard.types'
import { commerceDb } from '@/mocks/commerce-db'
import { toAdminSummary } from './admin-orders.handlers'
import { api, networkDelay, requireRole } from './utils'

const DAY = 86_400_000

/** Aggregated server-side — the browser never downloads every order to compute KPIs. */
export const adminDashboardHandlers = [
  http.get(api('/admin/dashboard'), async ({ request }) => {
    await networkDelay()
    const auth = requireRole(request, ['admin'])
    if ('error' in auth) return auth.error
    const days = Math.min(90, Math.max(7, Number(new URL(request.url).searchParams.get('days')) || 30))

    const orders = commerceDb.orders.all()
    const now = Date.now()
    const start = now - days * DAY
    const prevStart = start - days * DAY
    const paid = orders.filter((o) => o.paymentStatus === 'paid')
    const inRange = (o: { createdAt: string }, from: number, to: number) => {
      const t = new Date(o.createdAt).getTime()
      return t >= from && t < to
    }
    const current = paid.filter((o) => inRange(o, start, now))
    const previous = paid.filter((o) => inRange(o, prevStart, start))
    const sum = (list: typeof paid) => list.reduce((n, o) => n + o.pricing.total, 0)

    const daily = Array.from({ length: days }, (_, i) => {
      const dayStart = new Date(start + (i + 1) * DAY)
      const date = dayStart.toISOString().slice(0, 10)
      const sameDay = current.filter((o) => o.createdAt.slice(0, 10) === date)
      return { date, revenue: sum(sameDay), orders: sameDay.length }
    })

    const byProduct = new Map<string, DashboardData['topProducts'][number]>()
    for (const order of current) {
      for (const line of order.items) {
        const entry = byProduct.get(line.productId) ?? { productId: line.productId, name: line.productName, units: 0, revenue: 0 }
        entry.units += line.quantity
        entry.revenue += line.lineTotal
        byProduct.set(line.productId, entry)
      }
    }

    const body: DashboardData = {
      currency: 'INR',
      periodDays: days,
      revenue: { value: sum(current), previous: sum(previous) },
      paidOrders: { value: current.length, previous: previous.length },
      averageOrderValue: {
        value: current.length ? Math.round(sum(current) / current.length) : 0,
        previous: previous.length ? Math.round(sum(previous) / previous.length) : null,
      },
      openFulfillment: paid.filter((o) => !['delivered', 'cancelled'].includes(o.fulfillmentStatus)).length,
      daily,
      topProducts: [...byProduct.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 6),
      recentOrders: [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6).map(toAdminSummary),
    }
    return HttpResponse.json(body)
  }),
]
