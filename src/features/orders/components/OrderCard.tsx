import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { LineThumbnail } from '@/features/cart/components/LineThumbnail'
import { formatCurrency, formatDate } from '@/shared/lib/formatters'
import type { OrderSummary } from '../types/order.types'
import { OrderStatus } from './OrderStatus'

export function OrderCard({ order }: { order: OrderSummary }) {
  const extra = order.itemCount - 1
  return (
    <li>
      <Link
        to={paths.account.orderDetails(order.id)}
        className="flex items-center gap-4 rounded-xl border bg-card p-4 transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <LineThumbnail line={order.firstItem} className="hidden w-28 shrink-0 sm:block" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{order.id}</span>
            <span>Placed {formatDate(order.createdAt)}</span>
          </div>
          <p className="truncate font-medium">
            {order.firstItemName}
            {extra > 0 && <span className="text-muted-foreground"> + {extra} more</span>}
          </p>
          <OrderStatus paymentStatus={order.paymentStatus} fulfillmentStatus={order.fulfillmentStatus} />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-semibold tabular-nums">{formatCurrency(order.pricing.total, order.pricing.currency)}</span>
          <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
        </div>
      </Link>
    </li>
  )
}
