import api from '../../api/client'

import type {
  Notification,
  NotificationDeleteResponse,
} from './notifications.types'


export const notificationsService = {

  async getNotifications(): Promise<Notification[]> {

    const response = await api.get<Notification[]>(
      '/notifications'
    )

    return response.data

  },


  async markAsRead(id: string): Promise<Notification> {

    const response = await api.patch<Notification>(
      `/notifications/${id}/read`
    )

    return response.data

  },


  async deleteNotification(
    id: string
  ): Promise<NotificationDeleteResponse> {

    const response = await api.delete<NotificationDeleteResponse>(
      `/notifications/${id}`
    )

    return response.data

  },

}