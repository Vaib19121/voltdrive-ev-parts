import { CalendarCheck2 } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button } from '@/shared/components/ui/button'
import { formatLongDayIST, formatTimeIST } from '@/shared/lib/datetime'
import { CHANGE_CUTOFF_HOURS } from '../service-booking.constants'
import type { Appointment } from '../types/appointment.types'

export function BookingConfirmation({ appointment, onBookAnother }: { appointment: Appointment; onBookAnother: () => void }) {
  const rows = [
    ['Reference', appointment.reference],
    ['When', `${formatLongDayIST(appointment.start)}, ${formatTimeIST(appointment.start)}–${formatTimeIST(appointment.end)} IST`],
    ['Service', appointment.serviceType.name],
    ['Vehicle', `${appointment.vehicle.label}${appointment.vehicle.registration ? ` (${appointment.vehicle.registration})` : ''}`],
    ['Centre', `${appointment.center.name}, ${appointment.center.address}, ${appointment.center.city}`],
  ]
  return (
    <div className="mx-auto max-w-xl space-y-6 py-6 text-center" role="status">
      <CalendarCheck2 className="mx-auto size-12 text-primary" aria-hidden />
      <div className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold">You’re booked in</h1>
        <p className="text-muted-foreground">The centre will confirm your appointment shortly. We’ve sent the details to your phone.</p>
      </div>
      <dl className="divide-y rounded-xl border bg-card text-left text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[100px_1fr] gap-4 px-4 py-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted-foreground">
        You can cancel or reschedule online up to {CHANGE_CUTOFF_HOURS} hours before your slot. After that, call the centre on{' '}
        {appointment.center.phone}.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link to={paths.account.appointments}>View my appointments</Link>
        </Button>
        <Button variant="outline" onClick={onBookAnother}>
          Book another service
        </Button>
      </div>
    </div>
  )
}
