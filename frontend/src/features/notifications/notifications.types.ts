import type { components } from '../../types/api.generated'


export type Notification =
  components['schemas']['NotificationResponse']


export type NotificationCreate =
  components['schemas']['NotificationCreate']


export interface NotificationDeleteResponse {
  notification_id: string
  message: string
}


export function getNotificationLabel(type: string): string {

  switch (type) {

    case 'interview_reminder':
      return 'Interview Reminder'

    case 'follow_up_reminder':
      return 'Follow-up Reminder'

    case 'application_update':
      return 'Application Update'

    case 'job_alert':
      return 'Job Alert'

    case 'system':
      return 'System Notification'

    default:
      return type.replaceAll('_', ' ')

  }

}


export function formatNotificationDate(
  value?: string | null
): string {

  if (!value) {
    return 'Immediate notification'
  }

  return new Date(value).toLocaleString('en-IN', {

    dateStyle: 'medium',

    timeStyle: 'short',

  })

}