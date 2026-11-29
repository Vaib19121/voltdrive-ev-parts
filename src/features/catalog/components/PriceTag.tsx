import { formatCurrency } from '@/shared/lib/formatters'
import { cn } from '@/shared/lib/utils'

interface PriceTagProps {
  price: number
  compareAtPrice: number | null
  currency: string
  prefix?: string
  className?: string
}

export function PriceTag({ price, compareAtPrice, currency, prefix, className }: PriceTagProps) {
  const onSale = !!compareAtPrice && compareAtPrice > price
  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2', className)}>
      {prefix && <span className="text-xs text-muted-foreground">{prefix}</span>}
      <span className="font-heading text-lg font-semibold">{formatCurrency(price, currency)}</span>
      {onSale && (
        <>
          <s className="text-sm text-muted-foreground">
            <span className="sr-only">was </span>
            {formatCurrency(compareAtPrice, currency)}
          </s>
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Save {formatCurrency(compareAtPrice - price, currency)}</span>
        </>
      )}
    </p>
  )
}
