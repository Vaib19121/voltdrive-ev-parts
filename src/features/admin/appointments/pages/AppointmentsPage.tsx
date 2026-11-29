import { CalendarX } from 'lucide-react'
import { useServiceCenters } from '@/features/service-booking/hooks/useServiceCenters'
import { appointmentStatusLabels } from '@/features/service-booking/service-booking.constants'
import { APPOINTMENT_STATUSES, type AppointmentStatus } from '@/features/service-booking/types/appointment.types'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { FilterSelect } from '@/shared/components/FilterSelect'
import { PageHeader } from '@/shared/components/PageHeader'
import { PaginationBar } from '@/shared/components/PaginationBar'
import { SearchInput } from '@/shared/components/SearchInput'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { toISTDate } from '@/shared/lib/datetime'
import { useTableParams } from '@/shared/hooks/useTableParams'
import { AppointmentsTable } from '../components/AppointmentsTable'
import { useAdminAppointments } from '../hooks/useAdminAppointments'

const FILTERS = ['centerId', 'status', 'from', 'to'] as const
const DEFAULT_SORT = { field: 'start', dir: 'asc' } as const

export function AppointmentsPage() {
  const params = useTableParams(FILTERS, DEFAULT_SORT)
  const { data: centers } = useServiceCenters()
  const today = toISTDate(new Date())
  // Default view: today onwards. An explicit empty "from" (cleared by the user) isn't possible via the input, so "All dates" sets from=all.
  const from = params.filters.from === 'all' ? undefined : (params.filters.from ?? today)
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useAdminAppointments({ ...params.apiParams, from })

  return (
    <div className="space-y-4">
      <PageHeader title="Appointments" description="Service bookings across all centres. Times are IST." className="pb-2" />
      <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
        <SearchInput value={params.q} onCommit={(q) => params.update({ q })} placeholder="Reference, customer, vehicle or registration" label="Search appointments" className="lg:max-w-xs" />
        <FilterSelect
          label="Service centre"
          allLabel="All centres"
          value={params.filters.centerId}
          options={(centers ?? []).map((c) => ({ value: c.id, label: c.city }))}
          onChange={(centerId) => params.update({ centerId })}
        />
        <FilterSelect
          label="Status"
          allLabel="All statuses"
          value={params.filters.status as AppointmentStatus | undefined}
          options={APPOINTMENT_STATUSES.map((s) => ({ value: s, label: appointmentStatusLabels[s] }))}
          onChange={(status) => params.update({ status })}
        />
        <div className="flex items-center gap-2">
          <Input type="date" aria-label="From date" value={from ?? ''} onChange={(e) => params.update({ from: e.target.value || 'all' })} className="w-full sm:w-40" />
          <span className="text-sm text-muted-foreground">to</span>
          <Input type="date" aria-label="To date" value={params.filters.to ?? ''} min={from} onChange={(e) => params.update({ to: e.target.value || undefined })} className="w-full sm:w-40" />
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => params.update({ from: undefined, to: today })}>
            Today
          </Button>
          <Button variant="ghost" size="sm" onClick={() => params.update({ from: 'all', to: undefined, sort: { field: 'start', dir: 'desc' } })}>
            All dates
          </Button>
        </div>
      </div>
      {isError ? (
        <ErrorState title="Couldn’t load appointments" error={error} onRetry={() => refetch()} />
      ) : (
        <>
          <AppointmentsTable
            appointments={data?.items ?? []}
            isLoading={isPending}
            isRefreshing={isPlaceholderData}
            sort={params.sort}
            onSortChange={(sort) => params.update({ sort })}
            empty={<EmptyState icon={CalendarX} title="No appointments" description="Nothing matches these filters." className="m-4 border-none" />}
          />
          {data && (
            <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
              <p className="text-sm text-muted-foreground">{data.total} appointments</p>
              <PaginationBar page={data.page} pageSize={data.pageSize} total={data.total} onPageChange={(page) => params.update({ page })} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
