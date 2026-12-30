import api from '../../api/client'
import type { components } from '../../types/api.generated'

export type DashboardData =
  components['schemas']['DashboardResponse']

export const dashboardService = {
  async getDashboard(): Promise<DashboardData> {
    const response = await api.get<DashboardData>(
      '/dashboard/me',
    )

    return response.data
  },
}