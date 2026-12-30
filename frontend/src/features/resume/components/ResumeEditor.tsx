import {
  UserRound,
  FileText,
  Code2,
  BriefcaseBusiness,
  GraduationCap,
  FolderKanban,
  Award,
} from 'lucide-react'

import type { ReactNode } from 'react'
import type { ResumeFormData } from '../types'

interface ResumeEditorProps {
  form: ResumeFormData
  onChange: (
    field: keyof ResumeFormData,
    value: string,
  ) => void
  disabled?: boolean
}

function Section({
  title,
  icon,
  children,
}: {
  title: string
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <section className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">

      <div className="flex items-center gap-3">

        <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
          {icon}
        </div>

        <h2 className="font-semibold">
          {title}
        </h2>

      </div>

      {children}

    </section>
  )
}

export default function ResumeEditor({
  form,
  onChange,
  disabled = false,
}: ResumeEditorProps) {
  const inputClass =
    'w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm outline-none transition focus:border-indigo-500'

  function input(
    field: keyof ResumeFormData,
    label: string,
    placeholder: string,
    maxLength: number,
    type = 'text',
    required = false,
  ) {
    return (
      <div className="space-y-2">

        <label
          htmlFor={`resume-${field}`}
          className="text-sm font-medium text-zinc-300"
        >
          {label}
        </label>

        <input
          id={`resume-${field}`}
          type={type}
          value={form[field]}
          placeholder={placeholder}
          maxLength={maxLength}
          minLength={required ? 2 : undefined}
          required={required}
          onChange={(event) =>
            onChange(field, event.target.value)
          }
          className={inputClass}
        />

      </div>
    )
  }

  function textarea(
    field: keyof ResumeFormData,
    label: string,
    placeholder: string,
    rows = 5,
  ) {
    return (
      <div className="space-y-2">

        <label
          htmlFor={`resume-${field}`}
          className="sr-only"
        >
          {label}
        </label>

        <textarea
          id={`resume-${field}`}
          value={form[field]}
          placeholder={placeholder}
          rows={rows}
          onChange={(event) =>
            onChange(field, event.target.value)
          }
          className={`${inputClass} resize-y leading-relaxed`}
        />

        <p className="text-right text-xs text-zinc-500">
          {form[field].length} characters
        </p>

      </div>
    )
  }

  return (
    <fieldset
      disabled={disabled}
      className="min-w-0 space-y-6"
    >

      <Section
        title="Contact information"
        icon={<UserRound size={22} />}
      >

        {input(
          'title',
          'Resume title',
          'Software Developer Resume',
          150,
          'text',
          true,
        )}

        <div className="grid gap-4 sm:grid-cols-2">

          {input(
            'name',
            'Full name',
            'Enter your name',
            150,
          )}

          {input(
            'email',
            'Email address',
            'you@example.com',
            255,
            'email',
          )}

          {input(
            'phone',
            'Phone number',
            '+91 XXXXX XXXXX',
            30,
            'tel',
          )}

          {input(
            'location',
            'Location',
            'Bengaluru, India',
            150,
          )}

        </div>

      </Section>

      <Section
        title="Professional summary"
        icon={<FileText size={22} />}
      >
        {textarea(
          'summary',
          'Professional summary',
          'Write a concise summary of your background, strengths and career goals...',
        )}
      </Section>

      <Section
        title="Technical skills"
        icon={<Code2 size={22} />}
      >

        <p className="text-sm text-zinc-400">
          Enter skills separated by commas or new lines.
        </p>

        {textarea(
          'skills',
          'Technical skills',
          'Python, Java, React, FastAPI, SQL, Docker...',
          4,
        )}

      </Section>

      <Section
        title="Work experience"
        icon={<BriefcaseBusiness size={22} />}
      >
        {textarea(
          'experience',
          'Work experience',
          'Job title | Company | Duration\nDescribe responsibilities and achievements...',
          7,
        )}
      </Section>

      <Section
        title="Education"
        icon={<GraduationCap size={22} />}
      >
        {textarea(
          'education',
          'Education',
          'Degree | College or University | Graduation year',
        )}
      </Section>

      <Section
        title="Projects"
        icon={<FolderKanban size={22} />}
      >
        {textarea(
          'projects',
          'Projects',
          'Project name\nTechnologies used\nDescription and achievements...',
          7,
        )}
      </Section>

      <Section
        title="Certifications"
        icon={<Award size={22} />}
      >
        {textarea(
          'certifications',
          'Certifications',
          'Certification name | Issuing organization | Year',
        )}
      </Section>

    </fieldset>
  )
}