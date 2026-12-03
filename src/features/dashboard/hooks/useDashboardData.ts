import { useQuery } from '@tanstack/react-query'
import { dashboardApi } from '@/features/dashboard/api/dashboardApi'

export const dashboardKeys = {
  activity: ['dashboard', 'activity'] as const,
  statistics: ['dashboard', 'statistics'] as const,
}

export function useDashboardActivity() {
  return useQuery({
    queryKey: dashboardKeys.activity,
    queryFn: dashboardApi.getActivity,
  })
}

export function useDashboardStatistics() {
  return useQuery({
    queryKey: dashboardKeys.statistics,
    queryFn: dashboardApi.getStatistics,
  })
}
