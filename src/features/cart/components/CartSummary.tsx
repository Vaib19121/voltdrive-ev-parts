import type { ReactNode } from 'react'
import { Separator } from '@/shared/components/ui/separator'
import { formatCurrency } from '@/shared/lib/formatters'
import type { CartPricing } from '../types/cart.types'

interface CartSummaryProps {
  pricing: CartPricing
  promoCode?: string | null
  /** Promo form, checkout button, etc. */
  children?: ReactNode
  title?: string
}

/** Displays totals exactly as the server computed them — no client-side arithmetic. */
export function CartSummary({ pricing, promoCode, children, title = 'Order summary' }: CartSummaryProps) {
  const money = (value: number) => formatCurrency(value, pricing.currency)
  const rows: [string, string, string?][] = [
    ['Subtotal', money(pricing.subtotal)],
    ...(pricing.discount > 0
      ? ([[`Discount${promoCode ? ` (${promoCode})` : ''}`, `−${money(pricing.discount)}`, 'text-primary']] as [string, string, string][])
      : []),
    [`GST (${pricing.taxRatePercent}%)`, money(pricing.tax)],
    ['Shipping', pricing.shipping === 0 ? 'Free' : money(pricing.shipping)],
  ]

  return (
    <section aria-labelledby="summary-heading" className="space-y-4 rounded-2xl border bg-card p-5">
      <h2 id="summary-heading" className="font-heading text-lg font-semibold">
        {title}
      </h2>
      <dl className="space-y-2 text-sm">
        {rows.map(([label, value, className]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className={className ?? 'tabular-nums'}>{value}</dd>
          </div>
        ))}
      </dl>
      <Separator />
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-medium">Total</span>
        <span className="font-heading text-2xl font-bold tabular-nums">{money(pricing.total)}</span>
      </div>
      {children}
    </section>
  )
}
