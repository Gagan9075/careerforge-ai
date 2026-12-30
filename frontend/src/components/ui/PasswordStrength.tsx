interface PasswordStrengthProps {
  password: string
}

export default function PasswordStrength({
  password,
}: PasswordStrengthProps) {
  if (!password) {
    return null
  }

  const checks = [
    password.length >= 8,
    password.length >= 12,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ]

  const score = checks.filter(Boolean).length

  const strength =
    password.length < 8
      ? {
          label: 'Very weak',
          color: 'bg-red-500',
          text: 'text-red-400',
          width: '15%',
        }
      : score <= 3
        ? {
            label: 'Weak',
            color: 'bg-orange-500',
            text: 'text-orange-400',
            width: '40%',
          }
        : score <= 5
          ? {
              label: 'Good',
              color: 'bg-yellow-500',
              text: 'text-yellow-400',
              width: '70%',
            }
          : {
              label: 'Strong',
              color: 'bg-emerald-500',
              text: 'text-emerald-400',
              width: '100%',
            }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-zinc-400">
          Password strength
        </span>

        <span className={`text-xs font-medium ${strength.text}`}>
          {strength.label}
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
        <div
          className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
          style={{ width: strength.width }}
        />
      </div>

      <p className="text-xs leading-relaxed text-zinc-500">
        Use a long, unique password. A combination of letters,
        numbers and special characters is recommended.
      </p>
    </div>
  )
}