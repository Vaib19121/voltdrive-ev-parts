import { useState } from 'react'
import { APPOINTMENT_TRANSITIONS, appointmentStatusLabels } from '@/features/service-booking/service-booking.constants'
import type { AppointmentStatus } from '@/features/service-booking/types/appointment.types'
import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog'
import { Label } from '@/shared/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/shared/components/ui/radio-group'
import { Textarea } from '@/shared/components/ui/textarea'
import { getErrorMessage } from '@/shared/lib/api-client'
import { formatDayIST, formatTimeIST } from '@/shared/lib/datetime'
import { cn } from '@/shared/lib/utils'
import type { AdminAppointment } from '../admin-appointment.types'
import { useUpdateAppointmentStatus } from '../hooks/useAdminAppointments'

export function AppointmentStatusDialog({ appointment }: { appointment: AdminAppointment }) {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<AppointmentStatus | ''>('')
  const [note, setNote] = useState('')
  const update = useUpdateAppointmentStatus(appointment.id)
  const options = APPOINTMENT_TRANSITIONS[appointment.status]
  if (!options.length) return null

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) {
          setStatus('')
          setNote('')
          update.reset()
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Update
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {appointment.reference} · {appointment.customer.name}
          </DialogTitle>
          <DialogDescription>
            {appointment.serviceType.name}, {formatDayIST(appointment.start)} at {formatTimeIST(appointment.start)}. Currently{' '}
            <strong>{appointmentStatusLabels[appointment.status]}</strong>.
          </DialogDescription>
        </DialogHeader>
        <form
          id={`apt-status-${appointment.id}`}
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (status) update.mutate({ status, note: note.trim() || undefined }, { onSuccess: () => setOpen(false) })
          }}
        >
          <RadioGroup value={status} onValueChange={(v) => setStatus(v as AppointmentStatus)} className="gap-2" aria-label="New status">
            {options.map((option) => (
              <label
                key={option}
                htmlFor={`${appointment.id}-${option}`}
                className={cn('flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm hover:bg-muted/50', status === option && 'border-primary bg-primary/5')}
              >
                <RadioGroupItem id={`${appointment.id}-${option}`} value={option} />
                {appointmentStatusLabels[option]}
              </label>
            ))}
          </RadioGroup>
          <div className="space-y-2">
            <Label htmlFor={`${appointment.id}-note`}>Note (optional)</Label>
            <Textarea id={`${appointment.id}-note`} rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          {update.isError && (
            <p role="alert" className="text-sm text-destructive">
              {getErrorMessage(update.error)}
            </p>
          )}
        </form>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Close
          </Button>
          <Button type="submit" form={`apt-status-${appointment.id}`} variant={status === 'cancelled' ? 'destructive' : 'default'} disabled={!status || update.isPending}>
            {update.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
