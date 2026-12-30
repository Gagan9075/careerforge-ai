import api from '../../api/client'

import type {
  Application,
  ApplicationCreate,
  ApplicationUpdate,
} from './applications.types'


export const applicationsService = {

  async getApplications(): Promise<Application[]> {

    const response = await api.get<Application[]>(
      '/applications'
    )

    return response.data

  },


  async getApplication(id: string): Promise<Application> {

    const response = await api.get<Application>(
      `/applications/${id}`
    )

    return response.data

  },


  async createApplication(
    data: ApplicationCreate
  ): Promise<Application> {

    const response = await api.post<Application>(
      '/applications',
      data
    )

    return response.data

  },


  async updateApplication(
    id: string,
    data: ApplicationUpdate
  ): Promise<Application> {

    const response = await api.patch<Application>(
      `/applications/${id}`,
      data
    )

    return response.data

  },


  async deleteApplication(id: string): Promise<{
    application_id: string
    message: string
  }> {

    const response = await api.delete<{
      application_id: string
      message: string
    }>(`/applications/${id}`)

    return response.data

  },

}