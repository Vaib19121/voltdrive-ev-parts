import { apiClient } from '@/shared/lib/api-client'
import type {
  Appointment,
  CreateAppointmentPayload,
  ServiceCenter,
  ServiceType,
  SlotsResponse,
} from '../types/appointment.types'

export const serviceBookingApi = {
  serviceTypes: (signal?: AbortSignal) => apiClient.get<ServiceType[]>('/service-types', { signal }).then((r) => r.data),
  centers: (signal?: AbortSignal) => apiClient.get<ServiceCenter[]>('/service-centers', { signal }).then((r) => r.data),
  slots: (centerId: string, serviceTypeId: string, date: string, signal?: AbortSignal) =>
    apiClient
      .get<SlotsResponse>(`/service-centers/${encodeURIComponent(centerId)}/slots`, { params: { date, serviceTypeId }, signal })
      .then((r) => r.data),
  myAppointments: (signal?: AbortSignal) => apiClient.get<Appointment[]>('/appointments/me', { signal }).then((r) => r.data),
  create: (payload: CreateAppointmentPayload, idempotencyKey: string) =>
    apiClient.post<Appointment>('/appointments', payload, { headers: { 'Idempotency-Key': idempotencyKey } }).then((r) => r.data),
  cancel: (id: string) => apiClient.patch<Appointment>(`/appointments/${encodeURIComponent(id)}/cancel`).then((r) => r.data),
  reschedule: (id: string, start: string) =>
    apiClient.patch<Appointment>(`/appointments/${encodeURIComponent(id)}/reschedule`, { start }).then((r) => r.data),
}
