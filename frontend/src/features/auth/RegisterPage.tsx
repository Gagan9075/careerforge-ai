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

import { authService } from './auth.service'
import { getApiError } from '../../lib/api-error'

export default function RegisterPage() {
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const inputClass =
    'w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 outline-none transition focus:border-indigo-500'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (fullName.trim().length < 2) {
      toast.error('Please enter your full name')
      return
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      await authService.register({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
      })

      toast.success('Account created successfully')

      navigate('/login', { replace: true })
    } catch (error) {
      toast.error(getApiError(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md space-y-7">

      <div className="space-y-3">
        <div className="inline-flex rounded-xl bg-indigo-600 p-3">
          <Sparkles size={25} />
        </div>

        <h1 className="text-3xl font-bold">
          Create your account
        </h1>

        <p className="text-zinc-400">
          Start building your future with CareerForge AI.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">

        <div className="space-y-2">
          <label htmlFor="fullName" className="text-sm">
            Full name
          </label>

          <input
            id="fullName"
            className={inputClass}
            placeholder="Enter your full name"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            minLength={2}
            maxLength={150}
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm">
            Email address
          </label>

          <input
            id="email"
            type="email"
            className={inputClass}
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm">
            Password
          </label>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              className={`${inputClass} pr-12`}
              placeholder="Create a password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              maxLength={128}
              required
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

          <p className="text-xs text-zinc-500">
            Use at least 8 characters.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="confirmPassword" className="text-sm">
            Confirm password
          </label>

          <input
            id="confirmPassword"
            type="password"
            className={inputClass}
            placeholder="Confirm your password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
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
              Create account
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-zinc-400">
        Already have an account?{' '}
        <Link to="/login" className="text-indigo-400">
          Sign in
        </Link>
      </p>
    </div>
  )
}