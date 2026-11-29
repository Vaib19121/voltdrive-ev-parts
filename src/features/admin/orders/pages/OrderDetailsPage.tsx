import { ArrowLeft, PackageX } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { paths } from '@/app/router/paths'
import { OrderStatus } from '@/features/orders/components/OrderStatus'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import { Button } from '@/shared/components/ui/button'
import { getErrorStatus } from '@/shared/lib/api-client'
import { formatDateTime } from '@/shared/lib/formatters'
import { OrderDetailsPanel } from '../components/OrderDetailsPanel'
import { UpdateOrderStatusDialog } from '../components/UpdateOrderStatusDialog'
import { useAdminOrder } from '../hooks/useAdminOrders'

export function OrderDetailsPage() {
  const { orderId = '' } = useParams()
  const { data: order, isPending, isError, error, refetch } = useAdminOrder(orderId)

  const back = (
    <Button asChild variant="ghost" size="sm" className="-ml-2">
      <Link to={paths.admin.orders}>
        <ArrowLeft data-icon="inline-start" /> Orders
      </Link>
    </Button>
  )

  if (isPending) return <LoadingState label="Loading order…" />
  if (isError && getErrorStatus(error) === 404) return <div>{back}<EmptyState icon={PackageX} title="Order not found" className="mt-4" /></div>
  if (isError) return <ErrorState title="Couldn’t load this order" error={error} onRetry={() => refetch()} />

  return (
    <div className="space-y-6">
      {back}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">Order {order.id}</h1>
          <p className="text-sm text-muted-foreground">Placed {formatDateTime(order.createdAt)}</p>
          <OrderStatus paymentStatus={order.paymentStatus} fulfillmentStatus={order.fulfillmentStatus} alwaysShowFulfillment />
        </div>
        <UpdateOrderStatusDialog order={order} />
      </div>
      <OrderDetailsPanel order={order} />
    </div>
  )
}
