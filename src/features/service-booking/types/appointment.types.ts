import type { ID, ISODateString } from '@/shared/types/common.types'

export type VehicleClass = 'car' | 'two_wheeler'

export interface ServiceType {
  id: ID
  name: string
  description: string
  durationMinutes: number
  /** Indicative starting price; the centre confirms the final amount. */
  priceFrom: number
  currency: string
  appliesTo: 'all' | VehicleClass
}

export interface ServiceCenter {
  id: ID
  name: string
  address: string
  city: string
  phone: string
  /** Wall-clock IST times, HH:mm. */
  opensAt: string
  closesAt: string
  /** 0 = Sunday … 6 = Saturday. */
  closedWeekdays: number[]
  serviceTypeIds: ID[]
}

export interface TimeSlot {
  start: ISODateString
  end: ISODateString
  available: boolean
}

export interface SlotsResponse {
  centerId: ID
  serviceTypeId: ID
  date: string
  /** Empty when the centre is closed that day. */
  slots: TimeSlot[]
  closedReason?: string
}

export const APPOINTMENT_STATUSES = ['booked', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'] as const
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number]

/** The customer's own EV, as they describe it (we don't sell vehicles). */
export interface AppointmentVehicle {
  label: string
  registration: string | null
  vehicleClass: VehicleClass
}

export interface Appointment {
  id: ID
  reference: string
  status: AppointmentStatus
  start: ISODateString
  end: ISODateString
  serviceType: Pick<ServiceType, 'id' | 'name' | 'durationMinutes' | 'priceFrom' | 'currency'>
  center: Pick<ServiceCenter, 'id' | 'name' | 'address' | 'city' | 'phone'>
  vehicle: AppointmentVehicle
  contactPhone: string
  notes: string | null
  createdAt: ISODateString
  history: { status: AppointmentStatus; at: ISODateString; note?: string }[]
  /** Server-computed: whether the customer may still cancel/reschedule. */
  canChange: boolean
}

export interface CreateAppointmentPayload {
  serviceTypeId: ID
  centerId: ID
  start: ISODateString
  vehicle: AppointmentVehicle
  contactPhone: string
  notes?: string
}
