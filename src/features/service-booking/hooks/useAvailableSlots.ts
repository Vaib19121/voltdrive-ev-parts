import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/shared/constants/query-keys'
import { serviceBookingApi } from '../api/service-booking.api'

/**
 * Live availability. Short stale time + refetch on focus keeps it fresh; the
 * server still re-checks the slot when the booking is confirmed.
 */
export function useAvailableSlots(centerId: string | undefined, serviceTypeId: string | undefined, date: string | undefined) {
  return useQuery({
    queryKey: queryKeys.service.slots(centerId ?? '', serviceTypeId ?? '', date ?? ''),
    queryFn: ({ signal }) => serviceBookingApi.slots(centerId!, serviceTypeId!, date!, signal),
    enabled: !!centerId && !!serviceTypeId && !!date,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  })
}
