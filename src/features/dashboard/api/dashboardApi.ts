import { apiClient } from '@/shared/api/client'

export const dashboardApi = {
  async getActivity(): Promise<unknown> {
    const { data } = await apiClient.get<unknown>('/admin/activity')
    return data
  },

  async getStatistics(): Promise<unknown> {
    const { data } = await apiClient.get<unknown>('/admin/statistics')
    return data
  },
}
