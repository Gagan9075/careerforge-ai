import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut, Menu } from 'lucide-react'
import { toast } from 'sonner'

import { useAuthStore } from '../../stores/auth.store'
import NotificationBell from '../../features/notifications/components/NotificationBell'

interface HeaderProps {
  onMenuClick: () => void
}

export default function Header({ onMenuClick }: HeaderProps) {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const initials = user?.full_name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name[0])
    .join('')
    .toUpperCase() || 'U'

  function handleLogout() {
    logout()
    queryClient.clear()
    toast.success('Logged out successfully')
    navigate('/login', { replace: true })
  }

  return (
    <header className="flex h-20 shrink-0 items-center justify-between border-b border-zinc-800 bg-[#101014] px-4 md:px-8">

      <div className="flex items-center gap-4">
        <button
          aria-label="Open navigation"
          onClick={onMenuClick}
          className="text-zinc-400 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div>
          <p className="font-semibold">Career Workspace</p>
          <p className="hidden text-xs text-zinc-500 sm:block">
            Build. Improve. Achieve.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">

        <NotificationBell />

        <div className="flex items-center gap-3 border-l border-zinc-800 pl-4">

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-semibold">
            {initials}
          </div>

          <div className="hidden md:block">
            <p className="text-sm font-semibold">
              {user?.full_name}
            </p>

            <p className="text-xs capitalize text-zinc-500">
              {user?.role}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          aria-label="Logout"
          title="Logout"
          className="rounded-lg p-2.5 text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  )
}