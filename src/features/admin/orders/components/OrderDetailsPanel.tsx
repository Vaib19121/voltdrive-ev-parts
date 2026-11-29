import { Mail, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { CartSummary } from '@/features/cart/components/CartSummary'
import { lineSubtitle } from '@/features/cart/cart-line.utils'
import { LineThumbnail } from '@/features/cart/components/LineThumbnail'
import { OrderTimeline } from '@/features/orders/components/OrderTimeline'
import { paymentMethodLabels } from '@/features/orders/orders.constants'
import { formatCurrency } from '@/shared/lib/formatters'
import type { AdminOrder } from '../types/admin-order.types'

const card = 'rounded-xl border bg-card p-5'

export function OrderDetailsPanel({ order }: { order: AdminOrder }) {
  const a = order.shippingAddress
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <section aria-labelledby="items-h" className={card}>
          <h2 id="items-h" className="mb-4 font-medium">
            Line items
          </h2>
          <ul className="divide-y">
            {order.items.map((line) => (
              <li key={line.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <LineThumbnail line={line} className="w-16 shrink-0" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium">{line.productName}</p>
                  <p className="text-muted-foreground">
                    {line.sku} · {lineSubtitle(line)} · {formatCurrency(line.unitPrice, order.pricing.currency)} × {line.quantity}
                  </p>
                </div>
                <span className="text-sm tabular-nums">{formatCurrency(line.lineTotal, order.pricing.currency)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="history-h" className={card}>
          <h2 id="history-h" className="mb-5 font-medium">
            Status history
          </h2>
          <OrderTimeline history={order.history} current={order.fulfillmentStatus} />
        </section>
      </div>
      <div className="space-y-6">
        <section aria-labelledby="customer-h" className={`${card} space-y-2 text-sm`}>
          <h2 id="customer-h" className="font-medium">
            Customer
          </h2>
          <Link to={paths.admin.userDetails(order.customer.id)} className="block font-medium text-primary hover:underline">
            {order.customer.name}
          </Link>
          <p className="flex items-center gap-2 text-muted-foreground">
            <Mail className="size-4" aria-hidden /> {order.customer.email}
          </p>
          <p className="flex items-start gap-2 pt-2 text-muted-foreground">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              {a.fullName}, {a.line1}
              {a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.pincode} · {a.phone}
            </span>
          </p>
        </section>
        <CartSummary pricing={order.pricing} promoCode={order.promoCode} title="Payment">
          <p className="text-sm text-muted-foreground">Method: {paymentMethodLabels[order.paymentMethod]}</p>
        </CartSummary>
      </div>
    </div>
  )
}
