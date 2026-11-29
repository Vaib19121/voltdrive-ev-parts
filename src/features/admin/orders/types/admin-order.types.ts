import type { FulfillmentStatus, Order, OrderSummary, PaymentStatus } from '@/features/orders/types/order.types'
import type { ID } from '@/shared/types/common.types'

export interface OrderCustomer {
  id: ID
  name: string
  email: string
}

export interface AdminOrderSummary extends OrderSummary {
  customer: OrderCustomer
  paymentMethod: Order['paymentMethod']
}

export interface AdminOrder extends Order {
  customer: OrderCustomer
}

export interface AdminOrderFilters {
  q?: string
  paymentStatus?: PaymentStatus
  fulfillmentStatus?: FulfillmentStatus
  from?: string
  to?: string
  sort?: string
  page?: number
  pageSize?: number
}

export interface UpdateOrderStatusPayload {
  status: FulfillmentStatus
  note?: string
}
