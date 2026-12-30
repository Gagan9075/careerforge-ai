import {
  MapPin,
  Mail,
  GraduationCap,
  CheckCircle2,
  UserRound,
} from 'lucide-react'

interface ProfileHeaderProps {
  fullName: string
  email: string
  location: string
  degree: string
  completion: number
}

export default function ProfileHeader({
  fullName,
  email,
  location,
  degree,
  completion,
}: ProfileHeaderProps) {
  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join('')
    .toUpperCase()

  return (
    <section className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 md:p-8">

      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-indigo-600/10 blur-3xl" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/10 text-3xl font-bold text-indigo-300">
            {initials || <UserRound size={35} />}
          </div>

          <div className="space-y-2">

            <h2 className="text-2xl font-bold">
              {fullName}
            </h2>

            <p className="flex items-center gap-2 break-all text-sm text-zinc-400">
              <Mail size={15} />
              {email}
            </p>

            {degree && (
              <p className="flex items-center gap-2 text-sm text-zinc-400">
                <GraduationCap size={16} />
                {degree}
              </p>
            )}

            {location && (
              <p className="flex items-center gap-2 text-sm text-zinc-400">
                <MapPin size={15} />
                {location}
              </p>
            )}

          </div>

        </div>

        <div className="w-full space-y-3 rounded-xl border border-zinc-800 bg-zinc-950/50 p-5 lg:max-w-xs">

          <div className="flex items-center justify-between">

            <span className="text-sm text-zinc-400">
              Profile completion
            </span>

            <span className="text-xl font-bold text-indigo-400">
              {completion}%
            </span>

          </div>

          <div
            role="progressbar"
            aria-label="Profile completion"
            aria-valuenow={completion}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-zinc-800"
          >
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-500"
              style={{ width: `${completion}%` }}
            />
          </div>

          <p className="flex items-center gap-2 text-xs text-zinc-500">

            {completion === 100 && (
              <CheckCircle2
                size={15}
                className="text-emerald-400"
              />
            )}

            {completion === 100
              ? 'All profile fields completed'
              : 'Complete your profile to showcase your skills.'}

          </p>

        </div>

      </div>

    </section>
  )
}