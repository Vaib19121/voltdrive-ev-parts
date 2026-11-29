import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/shared/constants/query-keys'
import { serviceBookingApi } from '../api/service-booking.api'

/** Reference data — rarely changes, so it's cached for a long time. */
export function useServiceCenters() {
  return useQuery({ queryKey: queryKeys.service.centers, queryFn: ({ signal }) => serviceBookingApi.centers(signal), staleTime: 30 * 60_000 })
}

export function useServiceTypes() {
  return useQuery({ queryKey: queryKeys.service.types, queryFn: ({ signal }) => serviceBookingApi.serviceTypes(signal), staleTime: 30 * 60_000 })
}
