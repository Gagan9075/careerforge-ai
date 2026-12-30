import { useState } from 'react'

import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'

import {
  Bell,
  BellRing,
  CheckCircle2,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Trash2,
} from 'lucide-react'

import { toast } from 'sonner'

import { getApiError } from '../../lib/api-error'

import { useNotifications } from './useNotifications'

import { notificationsService } from './notifications.service'

import type { Notification } from './notifications.types'

import NotificationCard from './components/NotificationCard'


type NotificationFilter = 'all' | 'unread' | 'read'


export default function NotificationsPage() {

  const queryClient = useQueryClient()

  const [filter, setFilter] =
    useState<NotificationFilter>('all')

  const [deleteTarget, setDeleteTarget] =
    useState<Notification | null>(null)


  const {
    notifications,
    unreadCount,
    userId,
    isPending,
    isError,
    error,
    isFetching,
    refetch,
  } = useNotifications()


  // Mark notification as read.

  const readMutation = useMutation({

    mutationFn: notificationsService.markAsRead,

    onSuccess: async () => {

      await queryClient.invalidateQueries({
        queryKey: ['notifications', userId],
      })

    },

    onError: (error) => {

      toast.error(getApiError(error))

    },

  })


  // Delete notification.

  const deleteMutation = useMutation({

    mutationFn: notificationsService.deleteNotification,

    onSuccess: async (response) => {

      await queryClient.invalidateQueries({
        queryKey: ['notifications', userId],
      })

      setDeleteTarget(null)

      toast.success(response.message)

    },

    onError: (error) => {

      toast.error(getApiError(error))

    },

  })


  const visibleNotifications = notifications.filter(
    (notification) => {

      if (filter === 'unread') {
        return !notification.is_read
      }

      if (filter === 'read') {
        return notification.is_read
      }

      return true

    }
  )


  return (

    <div className="mx-auto max-w-350 space-y-7">


      {/* Header */}

      <section className="flex flex-wrap items-start justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold">

            Notifications

          </h1>

          <p className="mt-2 text-zinc-400">

            Manage your interview reminders and career updates.

          </p>

        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-2 rounded-xl border border-zinc-800 px-4 py-3 text-sm disabled:opacity-50"
        >

          <RefreshCw
            size={17}
            className={isFetching ? 'animate-spin' : ''}
          />

          Refresh

        </button>

      </section>


      {/* Overview cards */}

      {!isPending && !isError && (

        <section className="grid gap-5 sm:grid-cols-3">

          <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

            <Bell className="mb-4 text-indigo-400" />

            <p className="text-sm text-zinc-400">

              Total Notifications

            </p>

            <h2 className="mt-2 text-3xl font-bold">

              {notifications.length}

            </h2>

          </div>

          <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

            <BellRing className="mb-4 text-amber-400" />

            <p className="text-sm text-zinc-400">

              Unread Notifications

            </p>

            <h2 className="mt-2 text-3xl font-bold">

              {unreadCount}

            </h2>

          </div>

          <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

            <CheckCircle2 className="mb-4 text-emerald-400" />

            <p className="text-sm text-zinc-400">

              Read Notifications

            </p>

            <h2 className="mt-2 text-3xl font-bold">

              {notifications.length - unreadCount}

            </h2>

          </div>

        </section>

      )}


      {/* Filter buttons */}

      <div className="flex flex-wrap gap-3">

        {([
          { value: 'all', label: 'All Notifications' },
          { value: 'unread', label: 'Unread' },
          { value: 'read', label: 'Read' },
        ] as const).map((item) => (

          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
            className={`rounded-xl border px-5 py-2.5 text-sm transition ${
              filter === item.value
                ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300'
                : 'border-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >

            {item.label}

          </button>

        ))}

      </div>


      {/* Loading state */}

      {isPending ? (

        <div className="flex min-h-75 items-center justify-center">

          <LoaderCircle
            size={36}
            className="animate-spin text-indigo-400"
          />

        </div>


      ) : isError ? (

        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8">

          <AlertCircle className="mb-4 text-red-400" />

          <h2 className="text-xl font-semibold">

            Unable to load notifications

          </h2>

          <p className="mt-2 text-sm text-zinc-400">

            {getApiError(error)}

          </p>

          <button
            onClick={() => refetch()}
            className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm"
          >

            Try Again

          </button>

        </div>


      ) : visibleNotifications.length === 0 ? (

        <div className="rounded-2xl border border-zinc-800 bg-[#111115] py-16 text-center">

          <Bell
            size={45}
            className="mx-auto mb-5 text-zinc-600"
          />

          <h2 className="text-lg font-semibold">

            No {filter === 'all' ? '' : `${filter} `}
            notifications

          </h2>

          <p className="mt-2 text-sm text-zinc-500">

            {filter === 'unread'
              ? 'You are all caught up.'
              : 'Notifications will appear here when available.'}

          </p>

        </div>


      ) : (

        <section className="space-y-4">

          {visibleNotifications.map((notification) => (

            <NotificationCard
              key={notification.id}
              notification={notification}
              isBusy={
                readMutation.isPending ||
                deleteMutation.isPending
              }
              onMarkRead={(id) =>
                readMutation.mutate(id)
              }
              onDelete={() =>
                setDeleteTarget(notification)
              }
            />

          ))}

        </section>

      )}


      {/* Delete confirmation */}

      {deleteTarget && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-notification-title"
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#111115] p-6"
          >

            <Trash2
              size={30}
              className="mb-4 text-red-400"
            />

            <h2
              id="delete-notification-title"
              className="text-xl font-semibold"
            >

              Delete Notification?

            </h2>

            <p className="mt-3 text-sm leading-relaxed text-zinc-400">

              {deleteTarget.notification_type === 'interview_reminder' &&
              !deleteTarget.is_sent
                ? 'Deleting this reminder will remove it and stop future email delivery attempts for this notification.'
                : 'This notification will be permanently removed.'}

            </p>

            <div className="mt-6 flex justify-end gap-3">

              <button
                disabled={deleteMutation.isPending}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-zinc-700 px-5 py-3 text-sm"
              >

                Cancel

              </button>

              <button
                disabled={deleteMutation.isPending}
                onClick={() =>
                  deleteMutation.mutate(deleteTarget.id)
                }
                className="rounded-xl bg-red-600 px-5 py-3 text-sm hover:bg-red-500 disabled:opacity-50"
              >

                {deleteMutation.isPending
                  ? 'Deleting...'
                  : 'Delete'}

              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  )

}