import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  ShieldAlert,
  LoaderCircle,
} from 'lucide-react'
import { toast } from 'sonner'

import { authService } from './auth.service'
import { getApiError } from '../../lib/api-error'
import { useAuthStore } from '../../stores/auth.store'
import PasswordStrength from '../../components/ui/PasswordStrength'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const logout = useAuthStore((state) => state.logout)

  const [searchParams, setSearchParams] = useSearchParams()

  const [token] = useState(
    () => searchParams.get('token') ?? '',
  )

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (searchParams.has('token')) {
      const params = new URLSearchParams(searchParams)

      params.delete('token')

      setSearchParams(params, { replace: true })
    }
  }, [searchParams, setSearchParams])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (loading) return

    if (!token) {
      toast.error('Invalid password reset link')
      return
    }

    if (password.length < 8) {
      toast.error('Password must contain at least 8 characters')
      return
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      const response = await authService.resetPassword({
        token,
        new_password: password,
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

  if (!token || token.length < 32 || token.length > 256) {
    return (
      <div className="w-full max-w-md space-y-6">

        <div className="inline-flex rounded-xl bg-red-500/10 p-4">
          <ShieldAlert className="text-red-400" size={30} />
        </div>

        <h1 className="text-3xl font-bold">
          Invalid reset link
        </h1>

        <p className="text-zinc-400">
          This password reset link is missing or invalid.
          Please request a new password reset link.
        </p>

        <Link
          to="/forgot-password"
          className="block rounded-xl bg-indigo-600 py-3 text-center font-semibold transition hover:bg-indigo-500"
        >
          Request a new link
        </Link>

      </div>
    )
  }

  return (
    <div className="w-full max-w-md space-y-8">

      <div className="space-y-3">
        <div className="inline-flex rounded-xl bg-indigo-600 p-3">
          <ShieldCheck size={27} />
        </div>

        <h1 className="text-3xl font-bold">
          Create a new password
        </h1>

        <p className="text-zinc-400">
          Choose a strong and unique password to secure
          your CareerForge AI account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        <div className="space-y-2">

          <label htmlFor="new-password" className="text-sm font-medium">
            New password
          </label>

          <div className="relative">

            <input
              id="new-password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter new password"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 pr-12 outline-none focus:border-indigo-500"
            />

            <button
              type="button"
              aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-3.5 text-zinc-400"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>

          </div>

          <PasswordStrength password={password} />

        </div>

        <div className="space-y-2">

          <label htmlFor="confirm-password" className="text-sm font-medium">
            Confirm new password
          </label>

          <input
            id="confirm-password"
            type={showPassword ? 'text' : 'password'}
            required
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirm your password"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 outline-none focus:border-indigo-500"
          />

          {confirmPassword && (
            <p className={`text-xs ${
              password === confirmPassword
                ? 'text-emerald-400'
                : 'text-red-400'
            }`}>
              {password === confirmPassword
                ? 'Passwords match'
                : 'Passwords do not match'}
            </p>
          )}

        </div>

        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4">
          <p className="text-sm leading-relaxed text-indigo-300">
            Resetting your password will invalidate your
            previous login sessions.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || password !== confirmPassword}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold transition hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? (
            <>
              <LoaderCircle className="animate-spin" size={20} />
              Resetting password...
            </>
          ) : (
            <>
              Reset password
              <ArrowRight size={18} />
            </>
          )}
        </button>

      </form>

      <Link
        to="/forgot-password"
        className="block text-center text-sm text-indigo-400"
      >
        Request a new reset link
      </Link>

      <Link
        to="/login"
        className="flex items-center justify-center gap-2 text-sm text-zinc-400"
      >
        <ArrowLeft size={16} />
        Back to sign in
      </Link>

    </div>
  )
}