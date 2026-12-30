import { Link } from 'react-router-dom'

import {
  Building2,
  MapPin,
  BriefcaseBusiness,
  Bookmark,
  ArrowUpRight,
  Clock3,
  ExternalLink,
} from 'lucide-react'

import type { Job } from '../jobs.types'


interface JobCardProps {
  job: Job
  isSaved: boolean
  isSaving?: boolean
  onToggleSave: (jobId: string) => void
}


function getExperienceLabel(job: Job): string {

  const min = job.min_experience_years
  const max = job.max_experience_years

  if (min != null && max != null) {

    return min === max
      ? `${min} years`
      : `${min}–${max} years`

  }

  if (min != null) {
    return min === 0
      ? 'Entry level'
      : `${min}+ years`
  }

  if (max != null) {
    return `Up to ${max} years`
  }

  return job.experience_level || 'Not specified'

}


function getSafeUrl(value: string): string | null {

  try {

    const url = new URL(value)

    return ['http:', 'https:'].includes(url.protocol)
      ? url.href
      : null

  } catch {

    return null

  }

}


export default function JobCard({
  job,
  isSaved,
  isSaving = false,
  onToggleSave,
}: JobCardProps) {

  const skills = job.skills
    ?.split(',')
    .map((skill) => skill.trim())
    .filter(Boolean) ?? []

  const applicationUrl = getSafeUrl(
    job.application_url || job.source_url
  )


  return (

    <article className="flex h-full flex-col rounded-2xl border border-zinc-800 bg-[#111115] p-6 transition hover:border-indigo-500/40">

      {/* Job header */}

      <div className="mb-5 flex items-start justify-between gap-3">

        <div className="flex items-start gap-3">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">

            <Building2 size={23} />

          </div>

          <div>

            <Link
              to={`/jobs/${job.id}`}
              className="font-semibold transition hover:text-indigo-400"
            >
              {job.title}
            </Link>

            <p className="mt-1 text-sm text-zinc-400">
              {job.company}
            </p>

          </div>

        </div>


        <button
          type="button"
          disabled={isSaving}
          onClick={() => onToggleSave(job.id)}
          aria-pressed={isSaved}
          aria-label={isSaved ? 'Unsave job' : 'Save job'}
          className={`rounded-lg border p-2 transition disabled:opacity-50 ${
            isSaved
              ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-400'
              : 'border-zinc-800 text-zinc-400 hover:text-indigo-400'
          }`}
        >

          <Bookmark
            size={19}
            fill={isSaved ? 'currentColor' : 'none'}
          />

        </button>

      </div>


      {/* Job metadata */}

      <div className="space-y-3 text-sm text-zinc-400">

        <div className="flex items-center gap-2">

          <MapPin size={16} />

          {job.location || 'Location not specified'}

        </div>

        <div className="flex items-center gap-2">

          <BriefcaseBusiness size={16} />

          {job.employment_type
            ?.replaceAll('_', ' ') || 'Employment type not specified'}

        </div>

        <div className="flex items-center gap-2">

          <Clock3 size={16} />

          {getExperienceLabel(job)}

        </div>

      </div>


      {/* Skills */}

      <div className="mt-5 flex flex-wrap gap-2">

        {skills.slice(0, 5).map((skill, index) => (

          <span
            key={`${skill}-${index}`}
            className="rounded-lg bg-zinc-800/70 px-3 py-1.5 text-xs text-zinc-300"
          >

            {skill}

          </span>

        ))}

        {skills.length > 5 && (

          <span className="rounded-lg bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-400">

            +{skills.length - 5} more

          </span>

        )}

      </div>


      {/* Description */}

      <p className="my-5 line-clamp-3 text-sm leading-relaxed text-zinc-400">

        {job.description}

      </p>


      {/* Source */}

      <div className="mb-5 flex items-center justify-between text-xs text-zinc-500">

        <span className="capitalize">
          Source: {job.source}
        </span>

        <span>
          {job.posted_at
            ? new Date(job.posted_at).toLocaleDateString('en-IN')
            : 'Date not specified'}
        </span>

      </div>


      {/* Actions */}

      <div className="mt-auto grid grid-cols-2 gap-3">

        <Link
          to={`/jobs/${job.id}`}
          className="flex items-center justify-center gap-2 rounded-lg border border-zinc-700 px-3 py-2.5 text-sm transition hover:border-indigo-500"
        >

          View details

          <ArrowUpRight size={15} />

        </Link>

        {applicationUrl && job.is_active ? (

          <a
            href={applicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm transition hover:bg-indigo-500"
          >

            Apply

            <ExternalLink size={15} />

          </a>

        ) : (

          <span className="rounded-lg bg-zinc-800 px-3 py-2.5 text-center text-sm text-zinc-500">

            Unavailable

          </span>

        )}

      </div>

    </article>

  )

}