import type { FulfillmentStatus, PaymentMethodType, PaymentStatus } from './types/order.types'

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  pending: 'Payment pending',
  paid: 'Paid',
  failed: 'Payment failed',
  refunded: 'Refunded',
}

export const fulfillmentStatusLabels: Record<FulfillmentStatus, string> = {
  placed: 'Order placed',
  processing: 'Processing',
  ready_for_delivery: 'Ready for delivery',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export const paymentMethodLabels: Record<PaymentMethodType, string> = {
  card: 'Credit / debit card',
  upi: 'UPI',
  netbanking: 'Net banking',
}

/**
 * Allowed fulfilment transitions. The admin UI only offers these; the server
 * rejects anything else. Moving past "placed" requires a paid order.
 */
export const FULFILLMENT_TRANSITIONS: Record<FulfillmentStatus, FulfillmentStatus[]> = {
  placed: ['processing', 'cancelled'],
  processing: ['ready_for_delivery', 'cancelled'],
  ready_for_delivery: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered'],
  delivered: [],
  cancelled: [],
}
