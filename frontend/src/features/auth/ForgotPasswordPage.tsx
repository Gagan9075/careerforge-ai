import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  MailCheck,
  LoaderCircle,
  KeyRound,
} from 'lucide-react'
import { toast } from 'sonner'

import { authService } from './auth.service'
import { getApiError } from '../../lib/api-error'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (loading) return

    setLoading(true)

    try {
      await authService.forgotPassword({ email })

      setSubmitted(true)

      toast.success('Password reset request submitted')
    } catch (error) {
      toast.error(getApiError(error))
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="w-full max-w-md space-y-8">

        <div className="space-y-4">
          <div className="inline-flex rounded-2xl bg-emerald-500/10 p-4">
            <MailCheck className="text-emerald-400" size={32} />
          </div>

          <h1 className="text-3xl font-bold">
            Check your email
          </h1>

          <p className="leading-relaxed text-zinc-400">
            If an account exists with this email address,
            you will receive a password reset link.
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">

          <p className="text-sm text-zinc-400">
            Email address
          </p>

          <p className="break-all font-medium">
            {email}
          </p>

          <p className="text-sm leading-relaxed text-zinc-500">
            The reset link expires in 15 minutes.
            Remember to check your spam or junk folder.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="w-full rounded-xl border border-zinc-800 py-3 font-medium transition hover:bg-zinc-900"
        >
          Try again or use another email
        </button>

        <Link
          to="/login"
          className="flex items-center justify-center gap-2 text-sm text-indigo-400"
        >
          <ArrowLeft size={16} />
          Back to sign in
        </Link>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md space-y-8">

      <div className="space-y-3">
        <div className="inline-flex rounded-xl bg-indigo-600 p-3">
          <KeyRound size={26} />
        </div>

        <h1 className="text-3xl font-bold">
          Forgot your password?
        </h1>

        <p className="leading-relaxed text-zinc-400">
          Enter your registered email address and we will
          help you recover access to your account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email address
          </label>

          <div className="relative">

            <Mail
              size={19}
              className="absolute left-4 top-3.5 text-zinc-500"
            />

            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-3 pl-12 pr-4 outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold transition hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? (
            <>
              <LoaderCircle className="animate-spin" size={20} />
              Submitting request...
            </>
          ) : (
            <>
              Send reset link
              <ArrowRight size={18} />
            </>
          )}
        </button>

      </form>

      <Link
        to="/login"
        className="flex items-center justify-center gap-2 text-sm text-indigo-400"
      >
        <ArrowLeft size={16} />
        Back to sign in
      </Link>

    </div>
  )
}