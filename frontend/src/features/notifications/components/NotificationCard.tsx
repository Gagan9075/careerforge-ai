import { Link } from 'react-router-dom'

import {
  Bell,
  CalendarDays,
  BriefcaseBusiness,
  Clock3,
  CheckCheck,
  Trash2,
  ArrowUpRight,
  Mail,
} from 'lucide-react'

import type {
  Notification,
} from '../notifications.types'

import {
  getNotificationLabel,
  formatNotificationDate,
} from '../notifications.types'


interface NotificationCardProps {

  notification: Notification

  isBusy: boolean

  onMarkRead: (id: string) => void

  onDelete: (id: string) => void

}


export default function NotificationCard({

  notification,
  isBusy,
  onMarkRead,
  onDelete,

}: NotificationCardProps) {

  const isInterview =
    notification.notification_type === 'interview_reminder'

  const Icon = isInterview
    ? CalendarDays
    : notification.notification_type === 'job_alert'
      ? BriefcaseBusiness
      : Bell


  return (

    <article className={`rounded-2xl border p-5 transition ${
      notification.is_read
        ? 'border-zinc-800 bg-[#111115]'
        : 'border-indigo-500/30 bg-indigo-500/5'
    }`}>

      <div className="flex items-start gap-4">


        {/* Notification icon */}

        <div className={`shrink-0 rounded-xl p-3 ${
          isInterview
            ? 'bg-amber-500/10 text-amber-400'
            : 'bg-indigo-500/10 text-indigo-400'
        }`}>

          <Icon size={23} />

        </div>


        {/* Content */}

        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-center gap-3">

            <h3 className="font-semibold">

              {notification.title}

            </h3>

            {!notification.is_read && (

              <span className="rounded-full bg-indigo-500/20 px-2.5 py-1 text-xs text-indigo-300">

                New

              </span>

            )}

          </div>

          <p className="mt-2 whitespace-pre-wrap wrap-break-words text-sm leading-relaxed text-zinc-400">

            {notification.message}

          </p>


          {/* Notification metadata */}

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-zinc-500">

            <span className="capitalize">

              {getNotificationLabel(
                notification.notification_type
              )}

            </span>

            <span className="flex items-center gap-1.5">

              <Clock3 size={14} />

              {formatNotificationDate(
                notification.scheduled_at
              )}

            </span>

          </div>


          {/* Email status */}

          {isInterview && (

            <div className="mt-4 flex items-center gap-2 text-xs">

              <Mail
                size={15}
                className={
                  notification.is_sent
                    ? 'text-emerald-400'
                    : 'text-amber-400'
                }
              />

              <span className={
                notification.is_sent
                  ? 'text-emerald-400'
                  : 'text-amber-400'
              }>

                {notification.is_sent
                  ? 'Email accepted by provider'
                  : 'Email not sent yet'}

              </span>

            </div>

          )}


          {/* Notification actions */}

          <div className="mt-5 flex flex-wrap items-center gap-3">

            {notification.application_id && (

              <Link
                to={`/applications?applicationId=${notification.application_id}`}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium hover:bg-indigo-500"
              >

                View Application

                <ArrowUpRight size={14} />

              </Link>

            )}

            {!notification.is_read && (

              <button
                type="button"
                disabled={isBusy}
                onClick={() =>
                  onMarkRead(notification.id)
                }
                className="flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2 text-xs text-zinc-300 hover:border-indigo-500 disabled:opacity-50"
              >

                <CheckCheck size={15} />

                Mark as Read

              </button>

            )}

            <button
              type="button"
              disabled={isBusy}
              onClick={() =>
                onDelete(notification.id)
              }
              aria-label="Delete notification"
              className="flex items-center gap-2 rounded-lg border border-zinc-800 px-4 py-2 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-50"
            >

              <Trash2 size={14} />

              Delete

            </button>

          </div>

        </div>

      </div>

    </article>

  )

}