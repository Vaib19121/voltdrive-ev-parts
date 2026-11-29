import type { AppointmentStatus } from './types/appointment.types'

/** Customers can cancel or reschedule up to this many hours before the slot. Server enforces it. */
export const CHANGE_CUTOFF_HOURS = 24
/** How far ahead appointments can be booked. */
export const BOOKING_WINDOW_DAYS = 30

export const appointmentStatusLabels: Record<AppointmentStatus, string> = {
  booked: 'Booked',
  confirmed: 'Confirmed',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
  no_show: 'No-show',
}

/** Staff-side status changes. The admin UI offers only these; the server rejects others. */
export const APPOINTMENT_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  booked: ['confirmed', 'cancelled'],
  confirmed: ['in_progress', 'no_show', 'cancelled'],
  in_progress: ['completed'],
  completed: [],
  cancelled: [],
  no_show: [],
}

export const UPCOMING_STATUSES: AppointmentStatus[] = ['booked', 'confirmed', 'in_progress']

export const formatDuration = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${minutes / 60} hr${minutes > 60 ? 's' : ''}`)
