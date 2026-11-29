import { apiClient } from '@/shared/lib/api-client'
import type { Paginated } from '@/shared/types/api.types'
import type { AdminAppointment, UpdateAppointmentStatusPayload } from '../admin-appointment.types'

export const adminAppointmentsApi = {
  list: (params: Record<string, unknown>, signal?: AbortSignal) =>
    apiClient.get<Paginated<AdminAppointment>>('/admin/appointments', { params, signal }).then((r) => r.data),
  updateStatus: (id: string, payload: UpdateAppointmentStatusPayload) =>
    apiClient.patch<AdminAppointment>(`/admin/appointments/${encodeURIComponent(id)}/status`, payload).then((r) => r.data),
}
