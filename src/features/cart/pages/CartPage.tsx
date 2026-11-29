import { AlertTriangle, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { CartItem } from '../components/CartItem'
import { CartSummary } from '../components/CartSummary'
import { PromoCodeForm } from '../components/PromoCodeForm'
import { useCart } from '../hooks/useCart'

export function CartPage() {
  const { data: cart, isPending, isError, error, refetch } = useCart()

  let content
  if (isPending) content = <LoadingState label="Loading your cart…" />
  else if (isError) content = <ErrorState title="Couldn’t load your cart" error={error} onRetry={() => refetch()} />
  else if (!cart.items.length)
    content = (
      <EmptyState
        icon={ShoppingCart}
        title="Your cart is empty"
        description="Find chargers, batteries, spare parts and accessories for your EV."
        action={
          <Button asChild>
            <Link to={paths.products}>Browse products</Link>
          </Button>
        }
      />
    )
  else {
    const blocked = cart.items.some((item) => item.availability === 'out_of_stock')
    content = (
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {cart.warnings.length > 0 && (
            <ul className="space-y-1 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200">
              {cart.warnings.map((warning) => (
                <li key={warning} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden /> {warning}
                </li>
              ))}
            </ul>
          )}
          <ul className="divide-y" aria-label="Cart items">
            {cart.items.map((line) => (
              <CartItem key={line.id} line={line} currency={cart.pricing.currency} />
            ))}
          </ul>
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <CartSummary pricing={cart.pricing} promoCode={cart.promoCode}>
            <PromoCodeForm appliedCode={cart.promoCode} />
            {blocked ? (
              <Button size="lg" className="h-11 w-full" disabled>
                Remove out-of-stock items to continue
              </Button>
            ) : (
              <Button asChild size="lg" className="h-11 w-full">
                <Link to={paths.checkout}>Proceed to checkout</Link>
              </Button>
            )}
          </CartSummary>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Your cart"
        description={cart?.itemCount ? `${cart.itemCount} ${cart.itemCount === 1 ? 'item' : 'items'}` : undefined}
      />
      {content}
    </div>
  )
}
