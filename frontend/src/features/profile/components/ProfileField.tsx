interface ProfileFieldProps {
  label: string
  name: string
  value: string
  onChange?: (value: string) => void
  placeholder?: string
  type?: string
  maxLength?: number
  min?: number
  max?: number
  readOnly?: boolean
}

export default function ProfileField({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = 'text',
  maxLength,
  min,
  max,
  readOnly = false,
}: ProfileFieldProps) {
  return (
    <div className="space-y-2">

      <label
        htmlFor={name}
        className="text-sm font-medium text-zinc-300"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        min={min}
        max={max}
        readOnly={readOnly}
        onChange={(event) =>
          onChange?.(event.target.value)
        }
        className={`w-full rounded-xl border border-zinc-800
          bg-zinc-950 px-4 py-3 text-sm outline-none
          transition focus:border-indigo-500
          ${readOnly ? 'cursor-default text-zinc-500' : ''}
        `}
      />

    </div>
  )
}