import { Badge } from '@/shared/components/ui/badge'
import { cn } from '@/shared/lib/utils'
import { fulfillmentStatusLabels, paymentStatusLabels } from '../orders.constants'
import type { FulfillmentStatus, PaymentStatus } from '../types/order.types'

const paymentStyles: Record<PaymentStatus, string> = {
  pending: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  paid: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  failed: 'bg-destructive/10 text-destructive',
  refunded: 'bg-muted text-muted-foreground',
}

const fulfillmentStyles: Record<FulfillmentStatus, string> = {
  placed: 'bg-muted text-foreground',
  processing: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  ready_for_delivery: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  out_for_delivery: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
  delivered: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  cancelled: 'bg-muted text-muted-foreground line-through',
}

/** Payment and fulfilment are separate states, shown as separate badges. */
export function OrderStatus({
  paymentStatus,
  fulfillmentStatus,
  className,
  alwaysShowFulfillment,
}: {
  paymentStatus: PaymentStatus
  fulfillmentStatus: FulfillmentStatus
  className?: string
  /** Staff always see both states. */
  alwaysShowFulfillment?: boolean
}) {
  // Until payment succeeds, the fulfilment state isn't meaningful to the customer.
  const showFulfillment = alwaysShowFulfillment || paymentStatus === 'paid' || paymentStatus === 'refunded'
  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {showFulfillment && (
        <Badge variant="secondary" className={fulfillmentStyles[fulfillmentStatus]}>
          {fulfillmentStatusLabels[fulfillmentStatus]}
        </Badge>
      )}
      <Badge variant="secondary" className={paymentStyles[paymentStatus]}>
        {paymentStatusLabels[paymentStatus]}
      </Badge>
    </div>
  )
}
