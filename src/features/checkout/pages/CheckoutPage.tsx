import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, ShoppingCart } from 'lucide-react'
import type { ReactNode } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useCart } from '@/features/cart/hooks/useCart'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { formatCurrency } from '@/shared/lib/formatters'
import { AddressForm } from '../components/AddressForm'
import { CheckoutSummary } from '../components/CheckoutSummary'
import { PaymentGatewayDialog } from '../components/PaymentGatewayDialog'
import { PaymentMethod } from '../components/PaymentMethod'
import { useCreateOrder } from '../hooks/useCheckout'
import { usePaymentFlow } from '../hooks/usePaymentFlow'
import { type CheckoutFormValues, checkoutSchema } from '../schemas/checkout.schema'

export function CheckoutPage() {
  const { user } = useAuth()
  const { data: cart, isPending, isError, error, refetch } = useCart()
  const createOrder = useCreateOrder()
  const payment = usePaymentFlow()

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shippingAddress: { fullName: user?.name ?? '', phone: user?.phone ?? '', line1: '', line2: '', city: '', pincode: '' },
    },
  })

  const onSubmit = form.handleSubmit((values) => {
    if (!cart) return
    createOrder.mutate(
      {
        shippingAddress: { ...values.shippingAddress, line2: values.shippingAddress.line2 || undefined },
        paymentMethod: values.paymentMethod,
        cartVersion: cart.version,
      },
      { onSuccess: ({ order, payment: session }) => payment.start({ orderId: order.id, ...session }) },
    )
  })

  const shell = (content: ReactNode) => (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <PageHeader title="Checkout" />
      {content}
      <PaymentGatewayDialog flow={payment} />
    </div>
  )

  if (isPending) return shell(<LoadingState label="Loading your cart…" />)
  if (isError) return shell(<ErrorState title="Couldn’t load your cart" error={error} onRetry={() => refetch()} />)
  if (!cart.items.length && !payment.session) {
    return shell(
      <EmptyState
        icon={ShoppingCart}
        title="Nothing to check out"
        description="Your cart is empty."
        action={
          <Button asChild>
            <Link to={paths.products}>Browse products</Link>
          </Button>
        }
      />,
    )
  }

  const blocked = cart.items.some((item) => item.availability === 'out_of_stock')

  return shell(
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-10">
          <AddressForm />
          <PaymentMethod />
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <CheckoutSummary cart={cart}>
            {blocked ? (
              <Button asChild variant="outline" className="w-full">
                <Link to={paths.cart}>Some items are out of stock — review cart</Link>
              </Button>
            ) : (
              <Button type="submit" size="lg" className="h-11 w-full" disabled={createOrder.isPending}>
                <Lock data-icon="inline-start" />
                {createOrder.isPending ? 'Placing order…' : `Place order · ${formatCurrency(cart.pricing.total, cart.pricing.currency)}`}
              </Button>
            )}
            <p className="text-center text-xs text-muted-foreground">
              Your order is confirmed once payment succeeds. <Link to={paths.cart} className="underline">Edit cart</Link>
            </p>
          </CheckoutSummary>
        </div>
      </form>
    </FormProvider>,
  )
}
