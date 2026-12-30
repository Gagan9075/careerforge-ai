import { useQuery } from '@tanstack/react-query'

import { useAuthStore } from '../../stores/auth.store'

import { notificationsService } from './notifications.service'


export function useNotifications(autoRefresh = false) {

  const userId = useAuthStore((state) => state.user?.id)

  const query = useQuery({

    queryKey: ['notifications', userId],

    queryFn: notificationsService.getNotifications,

    enabled: Boolean(userId),

    staleTime: 15000,

    refetchInterval: autoRefresh ? 30000 : false,

    refetchOnWindowFocus: true,

    retry: false,

  })


  const notifications = query.data ?? []


  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length


  return {

    ...query,

    notifications,

    unreadCount,

    userId,

  }

}