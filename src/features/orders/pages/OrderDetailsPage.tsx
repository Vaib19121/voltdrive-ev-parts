import { ArrowLeft, CheckCircle2, Clock, CreditCard, MapPin, PackageX, XCircle } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router'
import { toast } from 'sonner'
import { paths } from '@/app/router/paths'
import { CartSummary } from '@/features/cart/components/CartSummary'
import { lineSubtitle } from '@/features/cart/cart-line.utils'
import { LineThumbnail } from '@/features/cart/components/LineThumbnail'
import { PaymentGatewayDialog } from '@/features/checkout/components/PaymentGatewayDialog'
import { type PaymentResult, usePaymentFlow } from '@/features/checkout/hooks/usePaymentFlow'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import { Button } from '@/shared/components/ui/button'
import { getErrorMessage, getErrorStatus } from '@/shared/lib/api-client'
import { formatCurrency, formatDateTime } from '@/shared/lib/formatters'
import { OrderStatus } from '../components/OrderStatus'
import { OrderTimeline } from '../components/OrderTimeline'
import { useOrder, useRetryPayment } from '../hooks/useOrders'
import { paymentMethodLabels } from '../orders.constants'
import type { Order } from '../types/order.types'

function ResultBanner({ result, order }: { result: PaymentResult | undefined; order: Order }) {
  // Trust the server's paymentStatus, not the redirect state, for what we show.
  if (order.paymentStatus === 'paid' && result === 'success') {
    return (
      <div role="status" className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden />
        <div>
          <p className="font-medium">Order confirmed</p>
          <p className="text-sm text-muted-foreground">Payment received. We’ll keep this page updated as your order is packed and shipped.</p>
        </div>
      </div>
    )
  }
  if (order.paymentStatus === 'failed') {
    return (
      <div role="alert" className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4">
        <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
        <div>
          <p className="font-medium">Payment failed</p>
          <p className="text-sm text-muted-foreground">No money was taken. Your cart is unchanged; you can retry payment below.</p>
        </div>
      </div>
    )
  }
  if (order.paymentStatus === 'pending') {
    return (
      <div role="status" className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
        <Clock className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden />
        <div>
          <p className="font-medium">Awaiting payment</p>
          <p className="text-sm text-muted-foreground">This order isn’t confirmed until payment is complete.</p>
        </div>
      </div>
    )
  }
  return null
}

export function OrderDetailsPage() {
  const { orderId = '' } = useParams()
  const location = useLocation()
  const paymentResult = (location.state as { paymentResult?: PaymentResult } | null)?.paymentResult
  const { data: order, isPending, isError, error, refetch } = useOrder(orderId)
  const retry = useRetryPayment()
  const payment = usePaymentFlow()

  const back = (
    <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
      <Link to={paths.account.orders}>
        <ArrowLeft data-icon="inline-start" /> All orders
      </Link>
    </Button>
  )

  if (isPending) return <LoadingState label="Loading order…" />
  if (isError && getErrorStatus(error) === 404) {
    return (
      <div>
        {back}
        <EmptyState icon={PackageX} title="Order not found" description="Check the order number, or find it in your order list." />
      </div>
    )
  }
  if (isError) return <ErrorState title="Couldn’t load this order" error={error} onRetry={() => refetch()} />

  const canPay = (order.paymentStatus === 'pending' || order.paymentStatus === 'failed') && order.fulfillmentStatus !== 'cancelled'
  const address = order.shippingAddress

  const startPayment = () =>
    retry.mutate(order.id, {
      onSuccess: (session) => payment.start({ orderId: order.id, ...session }),
      onError: (err) => toast.error(getErrorMessage(err)),
    })

  return (
    <div className="space-y-6">
      <title>{`Order ${order.id} | VoltDrive`}</title>
      <div>
        {back}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h1 className="font-heading text-2xl font-semibold tracking-tight">Order {order.id}</h1>
            <p className="text-sm text-muted-foreground">Placed {formatDateTime(order.createdAt)}</p>
          </div>
          <OrderStatus paymentStatus={order.paymentStatus} fulfillmentStatus={order.fulfillmentStatus} />
        </div>
      </div>

      <ResultBanner result={paymentResult} order={order} />
      {canPay && (
        <Button size="lg" onClick={startPayment} disabled={retry.isPending}>
          <CreditCard data-icon="inline-start" />
          {retry.isPending ? 'Starting payment…' : `Complete payment · ${formatCurrency(order.pricing.total, order.pricing.currency)}`}
        </Button>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section aria-labelledby="items-heading" className="rounded-2xl border bg-card p-5">
            <h2 id="items-heading" className="mb-4 font-heading text-lg font-semibold">
              Items
            </h2>
            <ul className="divide-y">
              {order.items.map((line) => (
                <li key={line.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <LineThumbnail line={line} className="w-20 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      <Link to={paths.productDetails(line.productId)} className="hover:underline">
                        {line.productName}
                      </Link>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {lineSubtitle(line)} · Qty {line.quantity}
                    </p>
                  </div>
                  <span className="tabular-nums">{formatCurrency(line.lineTotal, order.pricing.currency)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="timeline-heading" className="rounded-2xl border bg-card p-5">
            <h2 id="timeline-heading" className="mb-5 font-heading text-lg font-semibold">
              Status
            </h2>
            <OrderTimeline history={order.history} current={order.fulfillmentStatus} />
          </section>
        </div>

        <div className="space-y-6">
          <CartSummary pricing={order.pricing} promoCode={order.promoCode} title="Payment summary">
            <p className="text-sm text-muted-foreground">Payment method: {paymentMethodLabels[order.paymentMethod]}</p>
          </CartSummary>
          <section aria-labelledby="address-heading" className="space-y-2 rounded-2xl border bg-card p-5">
            <h2 id="address-heading" className="flex items-center gap-2 font-heading text-lg font-semibold">
              <MapPin className="size-4 text-primary" aria-hidden /> Delivery address
            </h2>
            <address className="text-sm not-italic text-muted-foreground">
              <span className="font-medium text-foreground">{address.fullName}</span>
              <br />
              {address.line1}
              {address.line2 && (
                <>
                  <br />
                  {address.line2}
                </>
              )}
              <br />
              {address.city}, {address.state} {address.pincode}
              <br />
              {address.phone}
            </address>
          </section>
        </div>
      </div>

      <PaymentGatewayDialog flow={payment} />
    </div>
  )
}
