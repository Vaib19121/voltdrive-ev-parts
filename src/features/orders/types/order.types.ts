import type { CartLine, CartPricing } from '@/features/cart/types/cart.types'
import type { ID, ISODateString } from '@/shared/types/common.types'

export const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]

/** Fulfilment is tracked separately from payment (per architecture doc). */
export const FULFILLMENT_STATUSES = [
  'placed',
  'processing',
  'ready_for_delivery',
  'out_for_delivery',
  'delivered',
  'cancelled',
] as const
export type FulfillmentStatus = (typeof FULFILLMENT_STATUSES)[number]

export const PAYMENT_METHODS = ['card', 'upi', 'netbanking'] as const
export type PaymentMethodType = (typeof PAYMENT_METHODS)[number]

export interface ShippingAddress {
  fullName: string
  phone: string
  line1: string
  line2?: string
  city: string
  state: string
  pincode: string
}

export interface OrderStatusEvent {
  type: 'payment' | 'fulfillment'
  status: PaymentStatus | FulfillmentStatus
  at: ISODateString
  note?: string
}

/** Snapshot of the cart line at the time of ordering — later catalogue changes don't alter it. */
export type OrderLine = Omit<CartLine, 'availability'>

export interface Order {
  id: ID
  createdAt: ISODateString
  items: OrderLine[]
  pricing: CartPricing
  promoCode: string | null
  shippingAddress: ShippingAddress
  paymentMethod: PaymentMethodType
  paymentStatus: PaymentStatus
  fulfillmentStatus: FulfillmentStatus
  history: OrderStatusEvent[]
  /** Set while payment is pending; used to resume the payment step. */
  paymentSessionId: ID | null
}

export type OrderSummary = Pick<
  Order,
  'id' | 'createdAt' | 'pricing' | 'paymentStatus' | 'fulfillmentStatus'
> & { itemCount: number; firstItemName: string; firstItem: OrderLine }

export interface CreateOrderPayload {
  shippingAddress: ShippingAddress
  paymentMethod: PaymentMethodType
  cartVersion: string
}

export interface CreateOrderResponse {
  order: Order
  /** Hand-off to the payment provider. The order is NOT confirmed until the provider says so. */
  payment: { sessionId: ID; amount: number; currency: string }
}
