import { AlertTriangle, Minus, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/shared/components/ui/button'
import { formatCurrency } from '@/shared/lib/formatters'
import { useRemoveCartItem, useUpdateCartItem } from '../hooks/useCart'
import { paths } from '@/app/router/paths'
import { lineSubtitle } from '../cart-line.utils'
import { type CartLine, MAX_LINE_QUANTITY } from '../types/cart.types'
import { LineThumbnail } from './LineThumbnail'

export function CartItem({ line, currency }: { line: CartLine; currency: string }) {
  const update = useUpdateCartItem()
  const remove = useRemoveCartItem()
  const busy = update.isPending || remove.isPending
  const detailsHref = paths.productDetails(line.productId)
  const title = line.productName

  const setQuantity = (quantity: number) => update.mutate({ lineId: line.id, quantity })

  return (
    <li className="flex gap-4 py-5 first:pt-0">
      <Link to={detailsHref} className="w-24 shrink-0 sm:w-32" tabIndex={-1} aria-hidden>
        <LineThumbnail line={line} />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:justify-between">
        <div className="min-w-0 space-y-1">
          <h3 className="font-medium">
            <Link to={detailsHref} className="hover:underline">
              {title}
            </Link>
          </h3>
          <p className="text-sm text-muted-foreground">{lineSubtitle(line)}</p>
          <p className="text-xs text-muted-foreground">SKU {line.sku}</p>
          <p className="text-sm text-muted-foreground">{formatCurrency(line.unitPrice, currency)} each</p>
          {line.availability === 'out_of_stock' && (
            <p className="flex items-center gap-1.5 text-sm text-destructive">
              <AlertTriangle className="size-4" aria-hidden /> Out of stock — remove to check out
            </p>
          )}
          {line.availability === 'pre_order' && <p className="text-sm text-sky-700 dark:text-sky-300">Pre-order</p>}
        </div>

        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
          <p className="font-semibold tabular-nums">{formatCurrency(line.lineTotal, currency)}</p>
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border" role="group" aria-label={`Quantity for ${title}`}>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Decrease quantity"
                disabled={busy || line.quantity <= 1}
                onClick={() => setQuantity(line.quantity - 1)}
              >
                <Minus />
              </Button>
              <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
                {line.quantity}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Increase quantity"
                disabled={busy || line.quantity >= MAX_LINE_QUANTITY || line.availability === 'out_of_stock'}
                onClick={() => setQuantity(line.quantity + 1)}
              >
                <Plus />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${title} from cart`}
              disabled={busy}
              onClick={() => remove.mutate(line.id)}
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      </div>
    </li>
  )
}
