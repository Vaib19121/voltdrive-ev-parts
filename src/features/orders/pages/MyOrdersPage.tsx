import { Package } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { paths } from '@/app/router/paths'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { PageHeader } from '@/shared/components/PageHeader'
import { PaginationBar } from '@/shared/components/PaginationBar'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { cn } from '@/shared/lib/utils'
import { OrderCard } from '../components/OrderCard'
import { useMyOrders } from '../hooks/useOrders'

export function MyOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useMyOrders({ page })

  let content
  if (isPending) {
    content = (
      <div className="space-y-3" aria-busy="true" aria-label="Loading orders">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
    )
  } else if (isError) {
    content = <ErrorState title="Couldn’t load your orders" error={error} onRetry={() => refetch()} />
  } else if (!data.items.length) {
    content = (
      <EmptyState
        icon={Package}
        title="No orders yet"
        description="When you order parts, you can track them here."
        action={
          <Button asChild>
            <Link to={paths.products}>Browse products</Link>
          </Button>
        }
      />
    )
  } else {
    content = (
      <>
        <ul className={cn('space-y-3 transition-opacity', isPlaceholderData && 'opacity-60')}>
          {data.items.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </ul>
        <PaginationBar
          page={data.page}
          pageSize={data.pageSize}
          total={data.total}
          onPageChange={(next) => setSearchParams(next > 1 ? { page: String(next) } : {})}
          className="pt-6"
        />
      </>
    )
  }

  return (
    <div>
      <PageHeader title="My orders" description="Track payment and delivery for your orders." />
      {content}
    </div>
  )
}
