import type { ReactNode } from 'react'
import { CartSummary } from '@/features/cart/components/CartSummary'
import type { Cart } from '@/features/cart/types/cart.types'
import { lineSubtitle } from '@/features/cart/cart-line.utils'
import { LineThumbnail } from '@/features/cart/components/LineThumbnail'
import { formatCurrency } from '@/shared/lib/formatters'

export function CheckoutSummary({ cart, children }: { cart: Cart; children?: ReactNode }) {
  return (
    <CartSummary pricing={cart.pricing} promoCode={cart.promoCode} title={`Order summary (${cart.itemCount})`}>
      <ul className="space-y-3 border-t pt-4" aria-label="Items">
        {cart.items.map((line) => (
          <li key={line.id} className="flex items-center gap-3">
            <LineThumbnail line={line} className="w-16 shrink-0" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-medium">
                {line.productName} <span className="text-muted-foreground">× {line.quantity}</span>
              </p>
              <p className="truncate text-xs text-muted-foreground">{lineSubtitle(line)}</p>
            </div>
            <span className="text-sm tabular-nums">{formatCurrency(line.lineTotal, cart.pricing.currency)}</span>
          </li>
        ))}
      </ul>
      {children}
    </CartSummary>
  )
}
