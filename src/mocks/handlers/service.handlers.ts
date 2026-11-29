import { http, HttpResponse } from 'msw'
import type { CreateAppointmentPayload } from '@/features/service-booking/types/appointment.types'
import { CHANGE_CUTOFF_HOURS } from '@/features/service-booking/service-booking.constants'
import { toISTDate } from '@/shared/lib/datetime'
import { serviceCenters, serviceTypes } from '@/mocks/data/service'
import { canCustomerChange, computeSlots, nextReference, serviceDb, toPublicAppointment } from '@/mocks/service-db'
import { api, apiError, getAuthUser, networkDelay } from './utils'

const MAX_UPCOMING_PER_CUSTOMER = 3
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const publicCenter = ({ bays: _bays, ...center }: (typeof serviceCenters)[number]) => center

/** Validates the requested slot against live availability — the atomic check that prevents double booking. */
function checkSlot(centerId: string, serviceTypeId: string, start: string, ignoreAppointmentId?: string) {
  const date = toISTDate(start)
  const { slots, closedReason } = computeSlots(serviceDb.all(), centerId, serviceTypeId, date, { ignoreAppointmentId })
  const slot = slots.find((s) => Date.parse(s.start) === Date.parse(start))
  if (!slot) return apiError(422, closedReason ?? 'That time isn’t a bookable slot.')
  if (!slot.available) {
    return apiError(409, 'Sorry, that slot was just taken. Please pick another time.', { start: 'SLOT_TAKEN' })
  }
  return null
}

export const serviceHandlers = [
  http.get(api('/service-types'), async () => {
    await networkDelay()
    return HttpResponse.json(serviceTypes)
  }),

  http.get(api('/service-centers'), async () => {
    await networkDelay()
    return HttpResponse.json(serviceCenters.map(publicCenter))
  }),

  http.get(api('/service-centers/:centerId/slots'), async ({ request, params }) => {
    await networkDelay()
    const url = new URL(request.url)
    const date = url.searchParams.get('date') ?? ''
    const serviceTypeId = url.searchParams.get('serviceTypeId') ?? ''
    if (!DATE_RE.test(date)) return apiError(422, 'Invalid date.')
    const centerId = String(params.centerId)
    if (!serviceCenters.some((c) => c.id === centerId)) return apiError(404, 'Service centre not found.')
    const { slots, closedReason } = computeSlots(serviceDb.all(), centerId, serviceTypeId, date)
    return HttpResponse.json({ centerId, serviceTypeId, date, slots, closedReason })
  }),

  http.post(api('/appointments'), async ({ request }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return apiError(401, 'Please sign in to book a service.')

    const key = request.headers.get('Idempotency-Key')
    const existingId = key ? serviceDb.idempotency.get(key) : undefined
    const existing = existingId ? serviceDb.find(existingId) : undefined
    if (existing) return HttpResponse.json(toPublicAppointment(existing))

    const body = (await request.json()) as CreateAppointmentPayload
    const type = serviceTypes.find((t) => t.id === body.serviceTypeId)
    const center = serviceCenters.find((c) => c.id === body.centerId)
    if (!type || !center) return apiError(422, 'Choose a service and a service centre.')
    if (!center.serviceTypeIds.includes(type.id)) return apiError(422, `${center.name} doesn’t offer ${type.name}.`)
    if (!body.vehicle?.label?.trim()) return apiError(422, 'Tell us which vehicle to service.')
    if (!['car', 'two_wheeler'].includes(body.vehicle.vehicleClass)) return apiError(422, 'Choose a vehicle type.')
    if (!body.contactPhone?.trim()) return apiError(422, 'Enter a contact number.')

    if (type.appliesTo !== 'all' && type.appliesTo !== body.vehicle.vehicleClass) {
      return apiError(422, `${type.name} isn’t available for this vehicle type.`)
    }

    const all = serviceDb.all()
    const upcoming = all.filter((a) => a.userId === user.id && ['booked', 'confirmed'].includes(a.status) && Date.parse(a.start) > Date.now())
    if (upcoming.length >= MAX_UPCOMING_PER_CUSTOMER) {
      return apiError(409, `You already have ${MAX_UPCOMING_PER_CUSTOMER} upcoming appointments. Cancel one to book another.`)
    }

    const slotError = checkSlot(center.id, type.id, body.start)
    if (slotError) return slotError

    const appointment = serviceDb.makeAppointment(all, {
      userId: user.id,
      centerId: center.id,
      serviceTypeId: type.id,
      start: body.start,
      status: 'booked',
      vehicle: {
        label: body.vehicle.label.trim(),
        registration: body.vehicle.registration?.trim().toUpperCase() || null,
        vehicleClass: body.vehicle.vehicleClass,
      },
      contactPhone: body.contactPhone.trim(),
      createdAt: new Date().toISOString(),
    })
    appointment.reference = nextReference(all)
    appointment.notes = body.notes?.trim() || null
    serviceDb.save(appointment)
    if (key) serviceDb.idempotency.set(key, appointment.id)
    return HttpResponse.json(toPublicAppointment(appointment), { status: 201 })
  }),

  http.get(api('/appointments/me'), async ({ request }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return apiError(401, 'Not authenticated.')
    const mine = serviceDb
      .all()
      .filter((a) => a.userId === user.id)
      .sort((a, b) => b.start.localeCompare(a.start))
      .map(toPublicAppointment)
    return HttpResponse.json(mine)
  }),

  http.patch(api('/appointments/:appointmentId/cancel'), async ({ request, params }) => {
    await networkDelay()
    const user = getAuthUser(request)
    const appointment = serviceDb.find(String(params.appointmentId))
    if (!user || !appointment || appointment.userId !== user.id) return apiError(404, 'Appointment not found.')
    if (!canCustomerChange(appointment)) {
      return apiError(409, `Appointments can only be cancelled online up to ${CHANGE_CUTOFF_HOURS} hours before the slot. Please call the centre.`)
    }
    appointment.status = 'cancelled'
    appointment.history.push({ status: 'cancelled', at: new Date().toISOString(), note: 'Cancelled by customer' })
    serviceDb.save(appointment)
    return HttpResponse.json(toPublicAppointment(appointment))
  }),

  http.patch(api('/appointments/:appointmentId/reschedule'), async ({ request, params }) => {
    await networkDelay()
    const user = getAuthUser(request)
    const appointment = serviceDb.find(String(params.appointmentId))
    if (!user || !appointment || appointment.userId !== user.id) return apiError(404, 'Appointment not found.')
    if (!canCustomerChange(appointment)) {
      return apiError(409, `Appointments can only be rescheduled online up to ${CHANGE_CUTOFF_HOURS} hours before the slot. Please call the centre.`)
    }
    const { start } = (await request.json()) as { start: string }
    const slotError = checkSlot(appointment.center.id, appointment.serviceType.id, start, appointment.id)
    if (slotError) return slotError

    const previous = appointment.start
    appointment.start = start
    appointment.end = new Date(Date.parse(start) + appointment.serviceType.durationMinutes * 60_000).toISOString()
    // A reschedule needs the centre to confirm again.
    appointment.status = 'booked'
    appointment.history.push({ status: 'booked', at: new Date().toISOString(), note: `Rescheduled from ${new Date(previous).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })}` })
    serviceDb.save(appointment)
    return HttpResponse.json(toPublicAppointment(appointment))
  }),
]
