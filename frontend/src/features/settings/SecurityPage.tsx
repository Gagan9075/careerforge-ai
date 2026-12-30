import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import {
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  LoaderCircle,
  KeyRound,
  Mail,
  UserRound,
  Info,
} from 'lucide-react'
import { toast } from 'sonner'

import { authService } from '../auth/auth.service'
import { useAuthStore } from '../../stores/auth.store'
import { getApiError } from '../../lib/api-error'
import PasswordStrength from '../../components/ui/PasswordStrength'

export default function SecurityPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPasswords, setShowPasswords] = useState(false)
  const [loading, setLoading] = useState(false)

  const inputClass =
    'w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 outline-none focus:border-indigo-500'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (loading) return

    if (newPassword.length < 8) {
      toast.error('New password must contain at least 8 characters')
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    if (currentPassword === newPassword) {
      toast.error('New password must be different')
      return
    }

    setLoading(true)

    try {
      const response = await authService.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      })

      logout()
      queryClient.clear()

      toast.success(response.message)

      navigate('/login', { replace: true })

    } catch (error) {
      toast.error(getApiError(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">

      <div>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
          <ShieldCheck size={14} />
          Account Security
        </div>

        <h1 className="text-3xl font-bold">
          Settings & Security
        </h1>

        <p className="mt-2 text-zinc-400">
          Manage your account information and protect your account.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">

        <div className="space-y-6">

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">

            <h2 className="mb-6 flex items-center gap-2 text-lg font-semibold">
              <UserRound size={20} className="text-indigo-400" />
              Account details
            </h2>

            <div className="space-y-5">

              <div>
                <p className="text-xs text-zinc-500">Full name</p>
                <p className="mt-1 font-medium">
                  {user?.full_name}
                </p>
              </div>

              <div>
                <p className="text-xs text-zinc-500">Email address</p>

                <p className="mt-1 flex items-center gap-2 break-all text-sm">
                  <Mail size={16} className="shrink-0 text-zinc-500" />
                  {user?.email}
                </p>
              </div>

              <div>
                <p className="text-xs text-zinc-500">Account role</p>

                <span className="mt-2 inline-block rounded-lg bg-indigo-500/10 px-3 py-1 text-sm capitalize text-indigo-300">
                  {user?.role}
                </span>
              </div>

              <div>
                <p className="text-xs text-zinc-500">Account status</p>

                <span className={`mt-2 inline-block rounded-lg px-3 py-1 text-sm ${
                  user?.is_active
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-red-500/10 text-red-400'
                }`}>
                  {user?.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

            </div>

          </section>

          <section className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-5">

            <h3 className="flex items-center gap-2 font-semibold text-indigo-300">
              <ShieldCheck size={19} />
              Security recommendations
            </h3>

            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-400">
              <li>• Use a unique password for CareerForge AI.</li>
              <li>• Never share your password or reset link.</li>
              <li>• Use a password manager whenever possible.</li>
              <li>• Change your password if you suspect unauthorized access.</li>
            </ul>

          </section>

        </div>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 xl:col-span-2">

          <div className="mb-8 flex items-start gap-4">

            <div className="rounded-xl bg-indigo-500/10 p-3">
              <LockKeyhole className="text-indigo-400" size={24} />
            </div>

            <div>
              <h2 className="text-xl font-semibold">
                Change password
              </h2>

              <p className="mt-1 text-sm text-zinc-400">
                Update your password to keep your account secure.
              </p>
            </div>

          </div>

          <form onSubmit={handleSubmit} className="max-w-xl space-y-6">

            <div className="space-y-2">

              <label htmlFor="current-password" className="text-sm font-medium">
                Current password
              </label>

              <input
                id="current-password"
                type={showPasswords ? 'text' : 'password'}
                required
                maxLength={128}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                placeholder="Enter your current password"
                className={inputClass}
              />

            </div>

            <div className="space-y-2">

              <label htmlFor="new-password" className="text-sm font-medium">
                New password
              </label>

              <input
                id="new-password"
                type={showPasswords ? 'text' : 'password'}
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Enter a new password"
                className={inputClass}
              />

              <PasswordStrength password={newPassword} />

            </div>

            <div className="space-y-2">

              <label htmlFor="confirm-password" className="text-sm font-medium">
                Confirm new password
              </label>

              <input
                id="confirm-password"
                type={showPasswords ? 'text' : 'password'}
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm your new password"
                className={inputClass}
              />

              {confirmPassword && (
                <p className={`text-xs ${
                  newPassword === confirmPassword
                    ? 'text-emerald-400'
                    : 'text-red-400'
                }`}>
                  {newPassword === confirmPassword
                    ? 'Passwords match'
                    : 'Passwords do not match'}
                </p>
              )}

            </div>

            <button
              type="button"
              onClick={() => setShowPasswords(!showPasswords)}
              className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
            >
              {showPasswords ? <EyeOff size={17} /> : <Eye size={17} />}
              {showPasswords ? 'Hide passwords' : 'Show passwords'}
            </button>

            <div className="flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">

              <Info size={20} className="shrink-0 text-amber-400" />

              <p className="text-sm leading-relaxed text-amber-200">
                Changing your password will invalidate your existing
                login sessions. You will need to sign in again.
              </p>

            </div>

            <button
              type="submit"
              disabled={loading || newPassword !== confirmPassword}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <LoaderCircle className="animate-spin" size={19} />
                  Updating password...
                </>
              ) : (
                <>
                  <KeyRound size={19} />
                  Update password
                </>
              )}
            </button>

          </form>

        </section>

      </div>

    </div>
  )
}