import type { AdminOrderSummary } from '@/features/admin/orders/types/admin-order.types'

export interface KpiValue {
  value: number
  /** Same metric for the previous period of equal length; null when not comparable. */
  previous: number | null
}

export interface DashboardData {
  currency: string
  periodDays: number
  /** Paid revenue (excludes failed, pending and refunded orders). */
  revenue: KpiValue
  paidOrders: KpiValue
  averageOrderValue: KpiValue
  /** Paid orders not yet delivered or cancelled — the operations backlog. */
  openFulfillment: number
  daily: { date: string; revenue: number; orders: number }[]
  topProducts: { productId: string; name: string; units: number; revenue: number }[]
  recentOrders: AdminOrderSummary[]
}
