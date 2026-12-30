import { useEffect, useRef, useState } from 'react'

import { Link } from 'react-router-dom'

import {
  Bell,
  ArrowUpRight,
  LoaderCircle,
  CalendarDays,
} from 'lucide-react'

import { useNotifications } from '../useNotifications'

import {
  formatNotificationDate,
} from '../notifications.types'


export default function NotificationBell() {

  const [isOpen, setIsOpen] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)

  const buttonRef = useRef<HTMLButtonElement>(null)


  const {
    notifications,
    unreadCount,
    isPending,
    isError,
  } = useNotifications(true)


  // Close dropdown when clicking outside or pressing Escape.

  useEffect(() => {

    if (!isOpen) return

    function handleOutsideClick(event: MouseEvent) {

      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {

        setIsOpen(false)

      }

    }

    function handleKeyDown(event: KeyboardEvent) {

      if (event.key === 'Escape') {

        setIsOpen(false)

        buttonRef.current?.focus()

      }

    }

    document.addEventListener('mousedown', handleOutsideClick)

    document.addEventListener('keydown', handleKeyDown)

    return () => {

      document.removeEventListener(
        'mousedown',
        handleOutsideClick
      )

      document.removeEventListener(
        'keydown',
        handleKeyDown
      )

    }

  }, [isOpen])


  const recentNotifications = notifications
    .filter((notification) => !notification.is_read)
    .slice(0, 5)


  return (

    <div
      ref={containerRef}
      className="relative"
    >


      {/* Bell button */}

      <button
        ref={buttonRef}
        type="button"
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((previous) => !previous)}
        className="relative rounded-xl border border-zinc-800 p-3 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
      >

        <Bell size={20} />

        {unreadCount > 0 && (

          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">

            {unreadCount > 99 ? '99+' : unreadCount}

          </span>

        )}

      </button>


      {/* Notification dropdown */}

      {isOpen && (

        <div className="absolute right-0 top-full z-50 mt-3 w-90 max-w-[85vw] overflow-hidden rounded-2xl border border-zinc-800 bg-[#111115] shadow-2xl">


          {/* Dropdown header */}

          <div className="flex items-center justify-between border-b border-zinc-800 p-4">

            <h3 className="font-semibold">

              Notifications

            </h3>

            <span className="text-xs text-indigo-400">

              {unreadCount} unread

            </span>

          </div>


          {/* Dropdown content */}

          <div className="max-h-96 overflow-y-auto">

            {isPending ? (

              <div className="flex justify-center py-10">

                <LoaderCircle className="animate-spin text-indigo-400" />

              </div>


            ) : isError ? (

              <p className="p-5 text-sm text-zinc-400">

                Unable to load notifications.

              </p>


            ) : recentNotifications.length === 0 ? (

              <div className="py-10 text-center">

                <Bell
                  size={32}
                  className="mx-auto mb-3 text-zinc-600"
                />

                <p className="text-sm text-zinc-400">

                  You're all caught up!

                </p>

              </div>

            ) : (

              recentNotifications.map((notification) => (

                <Link
                  key={notification.id}
                  to="/notifications"
                  onClick={() => setIsOpen(false)}
                  className="flex items-start gap-3 border-b border-zinc-800 p-4 transition hover:bg-zinc-800/50"
                >

                  <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400">

                    {notification.notification_type ===
                    'interview_reminder' ? (

                      <CalendarDays size={18} />

                    ) : (

                      <Bell size={18} />

                    )}

                  </div>

                  <div className="min-w-0 flex-1">

                    <h4 className="text-sm font-semibold">

                      {notification.title}

                    </h4>

                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">

                      {notification.message}

                    </p>

                    <p className="mt-2 text-[11px] text-zinc-500">

                      {formatNotificationDate(
                        notification.scheduled_at
                      )}

                    </p>

                  </div>

                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />

                </Link>

              ))

            )}

          </div>


          {/* Dropdown footer */}

          <Link
            to="/notifications"
            onClick={() => setIsOpen(false)}
            className="flex items-center justify-center gap-2 p-4 text-sm text-indigo-400 hover:bg-indigo-500/5"
          >

            View All Notifications

            <ArrowUpRight size={16} />

          </Link>

        </div>

      )}

    </div>

  )

}