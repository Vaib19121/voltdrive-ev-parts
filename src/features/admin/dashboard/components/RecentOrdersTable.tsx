import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { OrdersTable } from '@/features/admin/orders/components/OrdersTable'
import { Button } from '@/shared/components/ui/button'
import type { DashboardData } from '../types/dashboard.types'

export function RecentOrdersTable({ orders }: { orders: DashboardData['recentOrders'] }) {
  return (
    <section aria-labelledby="recent-h" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="recent-h" className="font-medium">
          Recent orders
        </h2>
        <Button asChild variant="ghost" size="sm">
          <Link to={paths.admin.orders}>
            All orders <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
      </div>
      <OrdersTable orders={orders} empty={<p className="p-6 text-center text-sm text-muted-foreground">No orders yet.</p>} />
    </section>
  )
}
