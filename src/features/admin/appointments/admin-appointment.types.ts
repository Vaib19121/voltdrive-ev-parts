import type { OrderCustomer } from '@/features/admin/orders/types/admin-order.types'
import type { Appointment, AppointmentStatus } from '@/features/service-booking/types/appointment.types'

export interface AdminAppointment extends Appointment {
  customer: OrderCustomer
}

export interface UpdateAppointmentStatusPayload {
  status: AppointmentStatus
  note?: string
}
