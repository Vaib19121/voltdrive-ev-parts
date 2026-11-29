import { Users } from 'lucide-react'
import { ROLES, type Role } from '@/app/config/constants'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { FilterSelect } from '@/shared/components/FilterSelect'
import { PageHeader } from '@/shared/components/PageHeader'
import { PaginationBar } from '@/shared/components/PaginationBar'
import { SearchInput } from '@/shared/components/SearchInput'
import { useTableParams } from '@/shared/hooks/useTableParams'
import { UsersTable } from '../components/UsersTable'
import { useAdminUsers } from '../hooks/useAdminUsers'
import { USER_STATUSES, type UserStatus } from '../types/user-admin.types'
import { roleLabels, userStatusLabels } from '../users.constants'

const FILTERS = ['role', 'status'] as const
const DEFAULT_SORT = { field: 'createdAt', dir: 'desc' } as const

export function UsersPage() {
  const params = useTableParams(FILTERS, DEFAULT_SORT)
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useAdminUsers(params.apiParams)

  return (
    <div className="space-y-4">
      <PageHeader title="Users" description="Customers and staff accounts." className="pb-2" />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <SearchInput value={params.q} onCommit={(q) => params.update({ q })} placeholder="Name, email or phone" label="Search users" className="sm:max-w-xs" />
        <FilterSelect
          label="Role"
          allLabel="All roles"
          value={params.filters.role as Role | undefined}
          options={Object.values(ROLES).map((r) => ({ value: r, label: roleLabels[r] }))}
          onChange={(role) => params.update({ role })}
        />
        <FilterSelect
          label="Status"
          allLabel="Any status"
          value={params.filters.status as UserStatus | undefined}
          options={USER_STATUSES.map((s) => ({ value: s, label: userStatusLabels[s] }))}
          onChange={(status) => params.update({ status })}
        />
      </div>
      {isError ? (
        <ErrorState title="Couldn’t load users" error={error} onRetry={() => refetch()} />
      ) : (
        <>
          <UsersTable
            users={data?.items ?? []}
            isLoading={isPending}
            isRefreshing={isPlaceholderData}
            sort={params.sort}
            onSortChange={(sort) => params.update({ sort })}
            empty={<EmptyState icon={Users} title="No users match" description="Try a different search or filter." className="m-4 border-none" />}
          />
          {data && (
            <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
              <p className="text-sm text-muted-foreground">{data.total} users</p>
              <PaginationBar page={data.page} pageSize={data.pageSize} total={data.total} onPageChange={(page) => params.update({ page })} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
