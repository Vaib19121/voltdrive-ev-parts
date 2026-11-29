import { http, HttpResponse } from 'msw'
import type { AdminAppointment, UpdateAppointmentStatusPayload } from '@/features/admin/appointments/admin-appointment.types'
import { APPOINTMENT_TRANSITIONS, appointmentStatusLabels } from '@/features/service-booking/service-booking.constants'
import { auditDb } from '@/mocks/audit-db'
import { db } from '@/mocks/db'
import { type StoredAppointment, serviceDb, toPublicAppointment } from '@/mocks/service-db'
import { api, apiError, compareBy, networkDelay, paginate, parseSort, requireRole } from './utils'

const STAFF = ['admin', 'service_staff']

function toAdmin(a: StoredAppointment): AdminAppointment {
  const user = db.users.findById(a.userId)
  return { ...toPublicAppointment(a), customer: { id: a.userId, name: user?.name ?? 'Deleted user', email: user?.email ?? '—' } }
}

export const adminAppointmentsHandlers = [
  http.get(api('/admin/appointments'), async ({ request }) => {
    await networkDelay()
    const auth = requireRole(request, STAFF)
    if ('error' in auth) return auth.error
    const url = new URL(request.url)
    const q = url.searchParams.get('q')?.trim().toLowerCase()
    const centerId = url.searchParams.get('centerId')
    const status = url.searchParams.get('status')
    const from = url.searchParams.get('from')
    const to = url.searchParams.get('to')
    const [field, dir] = parseSort(url.searchParams.get('sort'), ['start', 'createdAt'], ['start', 'asc'])

    const rows = serviceDb
      .all()
      .map(toAdmin)
      .filter(
        (a) =>
          (!q || [a.reference, a.customer.name, a.vehicle.label, a.vehicle.registration ?? ''].some((v) => v.toLowerCase().includes(q))) &&
          (!centerId || a.center.id === centerId) &&
          (!status || a.status === status) &&
          (!from || a.start.slice(0, 10) >= from) &&
          (!to || a.start.slice(0, 10) <= to),
      )
      .sort(compareBy((a) => a[field as 'start' | 'createdAt'], dir))
    return HttpResponse.json(paginate(rows, url, 15))
  }),

  http.patch(api('/admin/appointments/:appointmentId/status'), async ({ request, params }) => {
    await networkDelay()
    const auth = requireRole(request, STAFF)
    if ('error' in auth) return auth.error
    const appointment = serviceDb.find(String(params.appointmentId))
    if (!appointment) return apiError(404, 'Appointment not found.')
    const { status, note } = (await request.json()) as UpdateAppointmentStatusPayload

    if (!APPOINTMENT_TRANSITIONS[appointment.status].includes(status)) {
      return apiError(409, `Can’t change “${appointmentStatusLabels[appointment.status]}” to “${appointmentStatusLabels[status] ?? status}”.`)
    }
    if ((status === 'in_progress' || status === 'no_show') && Date.parse(appointment.start) - Date.now() > 3_600_000) {
      return apiError(409, 'This can only be set from one hour before the appointment.')
    }

    const previous = appointment.status
    appointment.status = status
    appointment.history.push({ status, at: new Date().toISOString(), note: note?.trim() || undefined })
    serviceDb.save(appointment)
    auditDb.record({
      actorId: auth.user.id,
      actorName: auth.user.name,
      action: 'appointment.status',
      targetType: 'appointment',
      targetId: appointment.id,
      summary: `${appointment.reference}: ${appointmentStatusLabels[previous]} → ${appointmentStatusLabels[status]}`,
    })
    return HttpResponse.json(toAdmin(appointment))
  }),
]
