import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/shared/constants/query-keys'
import { dashboardApi } from '../api/dashboard.api'

export function useDashboard(days: number) {
  return useQuery({
    queryKey: queryKeys.admin.dashboard(days),
    queryFn: ({ signal }) => dashboardApi.get(days, signal),
    placeholderData: keepPreviousData,
  })
}
