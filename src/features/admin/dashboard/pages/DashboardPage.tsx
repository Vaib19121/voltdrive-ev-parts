import { useSearchParams } from 'react-router'
import { ErrorState } from '@/shared/components/ErrorState'
import { PageHeader } from '@/shared/components/PageHeader'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatCompactCurrency, formatCurrency, formatNumber } from '@/shared/lib/formatters'
import { cn } from '@/shared/lib/utils'
import { OrdersOverviewChart } from '../components/OrdersOverviewChart'
import { RecentOrdersTable } from '../components/RecentOrdersTable'
import { RevenueCard } from '../components/RevenueCard'
import { SalesByProductChart } from '../components/SalesByProductChart'
import { useDashboard } from '../hooks/useDashboard'

const PERIODS = [7, 30, 90] as const

export function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = Number(searchParams.get('days'))
  const days = (PERIODS as readonly number[]).includes(requested) ? requested : 30
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useDashboard(days)
  const periodLabel = `${days} days`

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Paid orders only. Refunded, failed and unpaid orders are excluded."
        className="pb-0"
        actions={
          <Select value={String(days)} onValueChange={(v) => setSearchParams(v === '30' ? {} : { days: v })}>
            <SelectTrigger className="w-40" aria-label="Time period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {PERIODS.map((p) => (
                <SelectItem key={p} value={String(p)}>
                  Last {p} days
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      {isError ? (
        <ErrorState title="Couldn’t load the dashboard" error={error} onRetry={() => refetch()} />
      ) : isPending ? (
        <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      ) : (
        <div className={cn('space-y-6 transition-opacity', isPlaceholderData && 'opacity-60')}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <RevenueCard
              label="Revenue"
              value={formatCompactCurrency(data.revenue.value, data.currency)}
              kpi={data.revenue}
              periodLabel={periodLabel}
            />
            <RevenueCard label="Paid orders" value={formatNumber(data.paidOrders.value)} kpi={data.paidOrders} periodLabel={periodLabel} />
            <RevenueCard
              label="Average order value"
              value={formatCurrency(data.averageOrderValue.value, data.currency)}
              kpi={data.averageOrderValue}
              periodLabel={periodLabel}
            />
            <RevenueCard label="Awaiting delivery" value={formatNumber(data.openFulfillment)} hint="Paid orders not yet delivered (all time)" />
          </div>
          <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
            <OrdersOverviewChart data={data} />
            <SalesByProductChart data={data} />
          </div>
          <RecentOrdersTable orders={data.recentOrders} />
        </div>
      )}
    </div>
  )
}
