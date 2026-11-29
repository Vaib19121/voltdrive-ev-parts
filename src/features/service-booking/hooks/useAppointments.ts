import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { queryKeys } from '@/shared/constants/query-keys'
import { getErrorMessage, getFieldErrors } from '@/shared/lib/api-client'
import { serviceBookingApi } from '../api/service-booking.api'
import type { CreateAppointmentPayload } from '../types/appointment.types'

export function useMyAppointments() {
  return useQuery({ queryKey: queryKeys.service.myAppointments, queryFn: ({ signal }) => serviceBookingApi.myAppointments(signal) })
}

/** True when the server rejected a booking because someone else got the slot first. */
export const isSlotTaken = (error: unknown) => getFieldErrors(error)?.start === 'SLOT_TAKEN'

function useInvalidateBookings() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.service.myAppointments })
    queryClient.invalidateQueries({ queryKey: queryKeys.service.slotsAll })
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.appointments.all })
  }
}

export function useCreateAppointment() {
  const invalidate = useInvalidateBookings()
  // Reused for retries of the same attempt; replaced after a conflict so the next pick is a new request.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())
  return useMutation({
    mutationFn: (payload: CreateAppointmentPayload) => serviceBookingApi.create(payload, idempotencyKey),
    onSuccess: invalidate,
    onError: (error) => {
      if (isSlotTaken(error)) {
        invalidate()
        setIdempotencyKey(crypto.randomUUID())
      }
    },
  })
}

export function useCancelAppointment() {
  const invalidate = useInvalidateBookings()
  return useMutation({
    mutationFn: serviceBookingApi.cancel,
    onSuccess: (appointment) => {
      invalidate()
      toast.success(`Appointment ${appointment.reference} cancelled`)
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })
}

export function useRescheduleAppointment() {
  const invalidate = useInvalidateBookings()
  return useMutation({
    mutationFn: ({ id, start }: { id: string; start: string }) => serviceBookingApi.reschedule(id, start),
    onSuccess: invalidate,
    onError: (error) => {
      if (isSlotTaken(error)) invalidate()
    },
  })
}
