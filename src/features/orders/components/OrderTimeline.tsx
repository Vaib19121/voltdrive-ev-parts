import { Check, Circle, X } from 'lucide-react'
import { formatDateTime } from '@/shared/lib/formatters'
import { cn } from '@/shared/lib/utils'
import { fulfillmentStatusLabels, paymentStatusLabels } from '../orders.constants'
import type { FulfillmentStatus, OrderStatusEvent, PaymentStatus } from '../types/order.types'

const DELIVERY_STEPS: FulfillmentStatus[] = ['placed', 'processing', 'ready_for_delivery', 'out_for_delivery', 'delivered']

function label(event: OrderStatusEvent) {
  return event.type === 'payment'
    ? paymentStatusLabels[event.status as PaymentStatus]
    : fulfillmentStatusLabels[event.status as FulfillmentStatus]
}

export function OrderTimeline({ history, current }: { history: OrderStatusEvent[]; current: FulfillmentStatus }) {
  const events = [...history].reverse()
  const reached = DELIVERY_STEPS.indexOf(current)

  return (
    <div className="space-y-8">
      {current !== 'cancelled' && (
        <ol className="grid grid-cols-5 gap-1" aria-label="Delivery progress">
          {DELIVERY_STEPS.map((step, index) => {
            const done = index <= reached
            return (
              <li key={step} className="space-y-2" aria-current={index === reached ? 'step' : undefined}>
                <div className={cn('h-1.5 rounded-full', done ? 'bg-primary' : 'bg-muted')} />
                <p className={cn('text-[11px] leading-tight sm:text-xs', done ? 'font-medium' : 'text-muted-foreground')}>
                  {fulfillmentStatusLabels[step]}
                </p>
              </li>
            )
          })}
        </ol>
      )}

      <ol className="relative space-y-5 border-l pl-6" aria-label="Order history">
        {events.map((event, index) => {
          const failed = event.status === 'failed' || event.status === 'cancelled'
          const Icon = failed ? X : index === 0 ? Circle : Check
          return (
            <li key={`${event.type}-${event.status}-${event.at}`} className="relative">
              <span
                className={cn(
                  'absolute top-0.5 -left-[33px] flex size-4 items-center justify-center rounded-full ring-4 ring-background',
                  failed ? 'bg-destructive text-white' : 'bg-primary text-primary-foreground',
                )}
              >
                <Icon className="size-2.5" strokeWidth={3} aria-hidden />
              </span>
              <p className="text-sm font-medium">{label(event)}</p>
              <p className="text-xs text-muted-foreground">{formatDateTime(event.at)}</p>
              {event.note && <p className="mt-1 text-sm text-muted-foreground">{event.note}</p>}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
