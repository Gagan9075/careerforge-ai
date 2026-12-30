import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'

import { useAuthStore } from '../../stores/auth.store'
import { getApiError } from '../../lib/api-error'

export default function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)

    try {
      await login({ email, password })

      toast.success('Welcome to CareerForge AI')

      navigate('/dashboard', { replace: true })
    } catch (error) {
      toast.error(getApiError(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md space-y-8">

      <div className="space-y-3">
        <div className="inline-flex rounded-xl bg-indigo-600 p-3">
          <Sparkles size={25} />
        </div>

        <h1 className="text-3xl font-bold">
          Welcome back
        </h1>

        <p className="text-zinc-400">
          Sign in to continue your career journey.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email address
          </label>

          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 outline-none focus:border-indigo-500"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">

            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>

            <Link
              to="/forgot-password"
              className="text-sm font-medium text-indigo-400 transition hover:text-indigo-300"
            >
              Forgot password?
            </Link>

          </div>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 pr-12 outline-none focus:border-indigo-500"
            />

            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-3.5 text-zinc-400"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold transition hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? (
            <LoaderCircle className="animate-spin" size={20} />
          ) : (
            <>
              Sign in
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-zinc-400">
        Don't have an account?{' '}
        <Link to="/register" className="font-medium text-indigo-400">
          Create an account
        </Link>
      </p>
    </div>
  )
}