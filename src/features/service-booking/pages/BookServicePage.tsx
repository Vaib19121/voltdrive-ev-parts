import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle, CalendarClock } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { Textarea } from '@/shared/components/ui/textarea'
import { getErrorMessage } from '@/shared/lib/api-client'
import { formatLongDayIST, formatTimeIST } from '@/shared/lib/datetime'
import { formatCurrency } from '@/shared/lib/formatters'
import { AppointmentCalendar } from '../components/AppointmentCalendar'
import { BookingConfirmation } from '../components/BookingConfirmation'
import { ServiceCenterSelector } from '../components/ServiceCenterSelector'
import { ServiceTypeSelector } from '../components/ServiceTypeSelector'
import { StepSection } from '../components/StepSection'
import { TimeSlotPicker } from '../components/TimeSlotPicker'
import { VehicleSelector } from '../components/VehicleSelector'
import { isSlotTaken, useCreateAppointment } from '../hooks/useAppointments'
import { useAvailableSlots } from '../hooks/useAvailableSlots'
import { useServiceCenters, useServiceTypes } from '../hooks/useServiceCenters'
import { type BookingDetailsValues, bookingDetailsSchema } from '../schemas/appointment.schema'
import { CHANGE_CUTOFF_HOURS, formatDuration } from '../service-booking.constants'
import type { Appointment, VehicleClass } from '../types/appointment.types'

export function BookServicePage() {
  const { user } = useAuth()
  const { data: types } = useServiceTypes()
  const { data: centers } = useServiceCenters()

  const [vehicleClass, setVehicleClass] = useState<VehicleClass | null>(null)
  const [serviceTypeId, setServiceTypeId] = useState<string>()
  const [centerId, setCenterId] = useState<string>()
  const [date, setDate] = useState<string>()
  const [slotStart, setSlotStart] = useState<string>()
  const [booked, setBooked] = useState<Appointment | null>(null)
  const [slotTakenNotice, setSlotTakenNotice] = useState(false)

  const slots = useAvailableSlots(centerId, serviceTypeId, date)
  const create = useCreateAppointment()

  const serviceType = types?.find((t) => t.id === serviceTypeId)
  const center = centers?.find((c) => c.id === centerId)
  // The picked slot can fill up while the user fills in details; fresh slot data reveals it.
  const pickedSlot = slots.data?.slots.find((s) => s.start === slotStart)
  const slotNoLongerFree = !!slotStart && !!slots.data && !pickedSlot?.available

  const form = useForm<BookingDetailsValues>({
    resolver: zodResolver(bookingDetailsSchema),
    defaultValues: { vehicleLabel: '', registration: '', contactPhone: user?.phone ?? '', notes: '' },
  })
  const { register, handleSubmit, formState: { errors } } = form

  // Changing an earlier step clears the later ones that depend on it.
  const chooseVehicle = (nextClass: VehicleClass) => {
    setVehicleClass(nextClass)
    if (serviceType && serviceType.appliesTo !== 'all' && serviceType.appliesTo !== nextClass) {
      setServiceTypeId(undefined)
      setSlotStart(undefined)
    }
  }
  const chooseService = (id: string) => {
    setServiceTypeId(id)
    setSlotStart(undefined)
    if (center && !center.serviceTypeIds.includes(id)) {
      setCenterId(undefined)
      setDate(undefined)
    }
  }
  const chooseCenter = (id: string) => {
    setCenterId(id)
    setSlotStart(undefined)
    const next = centers?.find((c) => c.id === id)
    if (date && next) {
      const weekday = new Date(`${date}T12:00:00+05:30`).getUTCDay()
      if (next.closedWeekdays.includes(weekday)) setDate(undefined)
    }
  }
  const chooseDate = (value: string) => {
    setDate(value)
    setSlotStart(undefined)
  }

  const resetAll = () => {
    setBooked(null)
    setVehicleClass(null)
    setServiceTypeId(undefined)
    setCenterId(undefined)
    setDate(undefined)
    setSlotStart(undefined)
    form.reset({ vehicleLabel: '', registration: '', contactPhone: user?.phone ?? '', notes: '' })
    create.reset()
  }

  const onSubmit = handleSubmit((values) => {
    if (!serviceTypeId || !centerId || !slotStart || !vehicleClass) return
    setSlotTakenNotice(false)
    create.mutate(
      {
        serviceTypeId,
        centerId,
        start: slotStart,
        contactPhone: values.contactPhone,
        notes: values.notes || undefined,
        vehicle: { label: values.vehicleLabel, registration: values.registration || null, vehicleClass },
      },
      {
        onSuccess: (appointment) => {
          setBooked(appointment)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        },
        onError: (error) => {
          if (isSlotTaken(error)) {
            setSlotStart(undefined)
            setSlotTakenNotice(true)
            document.getElementById('step-4')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        },
      },
    )
  })

  if (booked) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <BookingConfirmation appointment={booked} onBookAnother={resetAll} />
      </div>
    )
  }

  const ready = !!vehicleClass && !!serviceTypeId && !!centerId && !!slotStart && !slotNoLongerFree

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <PageHeader title="Book fitting or repair" description="Get parts fitted, batteries checked or chargers installed at any VoltDrive service centre." />
      <form onSubmit={onSubmit} noValidate className="grid gap-10 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-10">
          <StepSection step={1} title="Your EV" done={!!vehicleClass}>
            <VehicleSelector value={vehicleClass} onChange={chooseVehicle} />
          </StepSection>

          <StepSection step={2} title="Service" done={!!serviceTypeId} disabled={!vehicleClass}>
            <ServiceTypeSelector types={types} vehicleClass={vehicleClass ?? undefined} value={serviceTypeId} onChange={chooseService} />
          </StepSection>

          <StepSection step={3} title="Service centre" done={!!centerId} disabled={!serviceTypeId}>
            <ServiceCenterSelector centers={centers} serviceType={serviceType} value={centerId} onChange={chooseCenter} />
          </StepSection>

          <StepSection step={4} title="Date and time" done={!!slotStart && !slotNoLongerFree} disabled={!centerId}>
            <div className="grid gap-6 md:grid-cols-[auto_1fr]">
              <AppointmentCalendar value={date} onChange={chooseDate} closedWeekdays={center?.closedWeekdays ?? []} />
              <div className="min-w-0 space-y-3">
                {(slotTakenNotice || slotNoLongerFree) && (
                  <p role="alert" className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                    That time was just booked by someone else. Availability has been refreshed — please pick another slot.
                  </p>
                )}
                <TimeSlotPicker
                  data={slots.data}
                  isLoading={slots.isFetching && !slots.data}
                  value={slotStart}
                  onChange={(start) => {
                    setSlotStart(start)
                    setSlotTakenNotice(false)
                  }}
                />
              </div>
            </div>
          </StepSection>

          <StepSection step={5} title="Your details" disabled={!slotStart}>
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.vehicleLabel} className="sm:col-span-2">
                <FieldLabel htmlFor="vehicleLabel">Make and model</FieldLabel>
                <Input
                  id="vehicleLabel"
                  placeholder={vehicleClass === 'two_wheeler' ? 'e.g. 2023 electric scooter, 3 kWh' : 'e.g. 2022 compact electric SUV'}
                  aria-invalid={!!errors.vehicleLabel}
                  {...register('vehicleLabel')}
                />
                <FieldError errors={[errors.vehicleLabel]} />
              </Field>
              <Field data-invalid={!!errors.registration}>
                <FieldLabel htmlFor="registration">Registration number</FieldLabel>
                <Input id="registration" placeholder="MH 12 AB 1234" className="uppercase placeholder:normal-case" aria-invalid={!!errors.registration} {...register('registration')} />
                <FieldError errors={[errors.registration]} />
              </Field>
              <Field data-invalid={!!errors.contactPhone}>
                <FieldLabel htmlFor="contactPhone">Mobile number</FieldLabel>
                <Input id="contactPhone" type="tel" autoComplete="tel" aria-invalid={!!errors.contactPhone} {...register('contactPhone')} />
                <FieldDescription>For reminders and updates from the centre.</FieldDescription>
                <FieldError errors={[errors.contactPhone]} />
              </Field>
              <Field data-invalid={!!errors.notes} className="sm:col-span-2">
                <FieldLabel htmlFor="notes">
                  Anything we should know? <span className="font-normal text-muted-foreground">(optional)</span>
                </FieldLabel>
                <Textarea id="notes" rows={3} placeholder="e.g. Fitting the wall charger I ordered (ORD-10412)" {...register('notes')} />
                <FieldError errors={[errors.notes]} />
              </Field>
            </FieldGroup>
          </StepSection>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Booking summary">
          <div className="space-y-4 rounded-2xl border bg-card p-5">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold">
              <CalendarClock className="size-5 text-primary" aria-hidden /> Summary
            </h2>
            <dl className="space-y-3 text-sm">
              {[
                ['Vehicle', vehicleClass ? (vehicleClass === 'car' ? 'Electric car' : 'Electric two-wheeler') : null],
                ['Service', serviceType ? `${serviceType.name} · ${formatDuration(serviceType.durationMinutes)}` : null],
                ['Centre', center ? `${center.city} — ${center.name.replace('VoltDrive Service — ', '')}` : null],
                ['When', slotStart ? `${formatLongDayIST(slotStart)}, ${formatTimeIST(slotStart)} IST` : null],
                ['Estimate', serviceType ? (serviceType.priceFrom === 0 ? 'Free' : `From ${formatCurrency(serviceType.priceFrom, serviceType.currency)}`) : null],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right font-medium">{value ?? <span className="font-normal text-muted-foreground">—</span>}</dd>
                </div>
              ))}
            </dl>
            {create.isError && !isSlotTaken(create.error) && (
              <p role="alert" className="text-sm text-destructive">
                {getErrorMessage(create.error)}
              </p>
            )}
            <Button type="submit" size="lg" className="h-11 w-full" disabled={!ready || create.isPending}>
              {create.isPending ? 'Booking…' : 'Confirm booking'}
            </Button>
            <p className="text-xs text-muted-foreground">
              Pay at the centre after the service. Free cancellation up to {CHANGE_CUTOFF_HOURS} hours before your slot.
            </p>
          </div>
        </aside>
      </form>
    </div>
  )
}
