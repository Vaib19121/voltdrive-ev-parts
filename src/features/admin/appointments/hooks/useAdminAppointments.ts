import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/shared/constants/query-keys'
import { adminAppointmentsApi } from '../api/admin-appointments.api'
import type { UpdateAppointmentStatusPayload } from '../admin-appointment.types'

export function useAdminAppointments(params: Record<string, unknown>) {
  return useQuery({
    queryKey: queryKeys.admin.appointments.list(params),
    queryFn: ({ signal }) => adminAppointmentsApi.list(params, signal),
    placeholderData: keepPreviousData,
    // The schedule changes as customers book; keep it reasonably fresh.
    refetchInterval: 60_000,
  })
}

export function useUpdateAppointmentStatus(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateAppointmentStatusPayload) => adminAppointmentsApi.updateStatus(id, payload),
    onSuccess: (appointment) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.appointments.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.service.slotsAll })
      queryClient.invalidateQueries({ queryKey: queryKeys.service.myAppointments })
      toast.success(`${appointment.reference} updated`)
    },
  })
}
