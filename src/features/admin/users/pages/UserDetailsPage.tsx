import { ArrowLeft, History, UserX } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { paths } from '@/app/router/paths'
import { OrdersTable } from '@/features/admin/orders/components/OrdersTable'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar'
import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import { getErrorStatus } from '@/shared/lib/api-client'
import { formatCurrency, formatDate, formatDateTime, formatRelative, getInitials } from '@/shared/lib/formatters'
import { UserRoleSelect } from '../components/UserRoleSelect'
import { UserStatusDialog } from '../components/UserStatusDialog'
import { useAdminUser } from '../hooks/useAdminUsers'
import { userStatusLabels } from '../users.constants'

const card = 'rounded-xl border bg-card p-5'

export function UserDetailsPage() {
  const { userId = '' } = useParams()
  const { user: me } = useAuth()
  const { data: user, isPending, isError, error, refetch } = useAdminUser(userId)

  const back = (
    <Button asChild variant="ghost" size="sm" className="-ml-2">
      <Link to={paths.admin.users}>
        <ArrowLeft data-icon="inline-start" /> Users
      </Link>
    </Button>
  )

  if (isPending) return <LoadingState label="Loading user…" />
  if (isError && getErrorStatus(error) === 404) return <div>{back}<EmptyState icon={UserX} title="User not found" className="mt-4" /></div>
  if (isError) return <ErrorState title="Couldn’t load this user" error={error} onRetry={() => refetch()} />

  const isSelf = me?.id === user.id
  const stats = [
    { label: 'Orders', value: String(user.orderCount) },
    { label: 'Total spent', value: formatCurrency(user.totalSpent) },
    { label: 'Joined', value: formatDate(user.createdAt) },
    { label: 'Last sign-in', value: user.lastLoginAt ? formatRelative(user.lastLoginAt) : 'Never' },
  ]

  return (
    <div className="space-y-6">
      {back}
      <div className="flex flex-wrap items-center gap-4">
        <Avatar className="size-14">
          <AvatarFallback className="text-lg">{getInitials(user.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">{user.name}</h1>
          <p className="text-sm text-muted-foreground">
            {user.email}
            {user.phone && ` · ${user.phone}`} · {userStatusLabels[user.status]}
          </p>
        </div>
      </div>

      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={card}>
            <dt className="text-sm text-muted-foreground">{s.label}</dt>
            <dd className="mt-1 text-xl font-semibold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="access-h" className={`${card} space-y-4`}>
        <div>
          <h2 id="access-h" className="font-medium">
            Access
          </h2>
          <p className="text-sm text-muted-foreground">
            {isSelf ? 'You can’t change your own role or status.' : 'Changes are recorded in the activity log below.'}
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-2">
            <Label htmlFor="user-role">Role</Label>
            <UserRoleSelect user={user} disabled={isSelf} />
          </div>
          <UserStatusDialog user={user} disabled={isSelf} />
        </div>
      </section>

      <section aria-labelledby="orders-h" className="space-y-3">
        <h2 id="orders-h" className="font-medium">
          Recent orders
        </h2>
        <OrdersTable
          orders={user.recentOrders}
          skeletonRows={3}
          empty={<p className="p-6 text-center text-sm text-muted-foreground">No orders yet.</p>}
        />
      </section>

      <section aria-labelledby="audit-h" className={card}>
        <h2 id="audit-h" className="mb-4 flex items-center gap-2 font-medium">
          <History className="size-4" aria-hidden /> Activity log
        </h2>
        {user.audit.length ? (
          <ul className="space-y-3">
            {user.audit.map((entry) => (
              <li key={entry.id} className="text-sm">
                <p>{entry.summary}</p>
                <p className="text-xs text-muted-foreground">
                  by {entry.actorName} · {formatDateTime(entry.at)}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No administrative changes yet.</p>
        )}
      </section>
    </div>
  )
}
