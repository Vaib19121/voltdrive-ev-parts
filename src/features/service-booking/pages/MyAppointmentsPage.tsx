import { CalendarPlus, CalendarX } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { useNow } from '@/shared/hooks/useNow'
import { AppointmentCard } from '../components/AppointmentCard'
import { useMyAppointments } from '../hooks/useAppointments'
import { UPCOMING_STATUSES } from '../service-booking.constants'

export function MyAppointmentsPage() {
  const { data, isPending, isError, error, refetch } = useMyAppointments()
  const now = useNow()
  const upcoming = (data ?? []).filter((a) => UPCOMING_STATUSES.includes(a.status) && Date.parse(a.end) > now).sort((a, b) => a.start.localeCompare(b.start))
  const past = (data ?? []).filter((a) => !upcoming.includes(a))

  const bookButton = (
    <Button asChild>
      <Link to={paths.serviceBook}>
        <CalendarPlus data-icon="inline-start" /> Book a service
      </Link>
    </Button>
  )

  return (
    <div>
      <PageHeader title="My appointments" description="Service bookings at VoltDrive centres." actions={bookButton} />
      {isPending ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading appointments">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      ) : isError ? (
        <ErrorState title="Couldn’t load your appointments" error={error} onRetry={() => refetch()} />
      ) : (
        <Tabs defaultValue="upcoming">
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
            <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="upcoming" className="mt-4">
            {upcoming.length ? (
              <ul className="space-y-3">
                {upcoming.map((a) => (
                  <AppointmentCard key={a.id} appointment={a} />
                ))}
              </ul>
            ) : (
              <EmptyState icon={CalendarX} title="No upcoming appointments" description="Book a service and it will appear here." />
            )}
          </TabsContent>
          <TabsContent value="past" className="mt-4">
            {past.length ? (
              <ul className="space-y-3">
                {past.map((a) => (
                  <AppointmentCard key={a.id} appointment={a} />
                ))}
              </ul>
            ) : (
              <EmptyState icon={CalendarX} title="No past appointments" />
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
