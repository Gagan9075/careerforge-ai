import { Link, useParams } from 'react-router-dom'

import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'

import {
  ArrowLeft,
  Building2,
  MapPin,
  BriefcaseBusiness,
  Bookmark,
  ExternalLink,
  Target,
  BrainCircuit,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Clock3,
  Sparkles,
} from 'lucide-react'

import { toast } from 'sonner'

import { jobsService } from './jobs.service'
import { useAuthStore } from '../../stores/auth.store'
import { getApiError } from '../../lib/api-error'


function getSafeUrl(value?: string | null): string | null {
  if (!value) return null

  try {
    const url = new URL(value)

    return ['http:', 'https:'].includes(url.protocol)
      ? url.href
      : null
  } catch {
    return null
  }
}


function formatScore(value: unknown): string {
  return typeof value === 'number' && Number.isFinite(value)
    ? `${Math.round(value)}%`
    : 'N/A'
}


function formatYears(value: number | null | undefined): string {
  return value == null
    ? 'Not specified'
    : `${value} years`
}


function ScoreCard({
  title,
  score,
}: {
  title: string
  score: unknown
}) {

  const value =
    typeof score === 'number' && Number.isFinite(score)
      ? Math.max(0, Math.min(score, 100))
      : null

  const color =
    value === null
      ? 'bg-zinc-600'
      : value >= 80
        ? 'bg-emerald-500'
        : value >= 60
          ? 'bg-indigo-500'
          : value >= 40
            ? 'bg-amber-500'
            : 'bg-red-500'

  return (
    <div className="rounded-xl border border-zinc-800 bg-[#0b0b0d] p-5">

      <p className="text-sm text-zinc-400">
        {title}
      </p>

      <h3 className="mt-3 text-3xl font-bold">
        {formatScore(score)}
      </h3>

      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800"
        role="progressbar"
        aria-label={title}
        aria-valuenow={value ?? undefined}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${value ?? 0}%` }}
        />
      </div>

    </div>
  )
}


export default function JobDetailsPage() {

  const { jobId } = useParams<{ jobId: string }>()

  const userId = useAuthStore((state) => state.user?.id)

  const queryClient = useQueryClient()


  // Fetch the selected job.

  const jobQuery = useQuery({

    queryKey: ['job', userId, jobId],

    queryFn: () => jobsService.getJob(jobId!),

    enabled: Boolean(jobId && userId),

    retry: false,

  })


  // Fetch saved jobs.

  const savedJobsQuery = useQuery({

    queryKey: ['saved-jobs', userId],

    queryFn: jobsService.getSavedJobs,

    enabled: Boolean(userId),

    retry: false,

  })


  const isSaved = savedJobsQuery.data?.some(
    (job) => job.job_id === jobId
  ) ?? false


  // Calculate compatibility only on user request.

  const matchQuery = useQuery({

    queryKey: ['job-match', userId, jobId],

    queryFn: () => jobsService.matchJob(jobId!),

    enabled: false,

    retry: false,

  })


  // Save or unsave the job.

  const saveMutation = useMutation({

    mutationFn: () => {

      return isSaved
        ? jobsService.unsaveJob(jobId!)
        : jobsService.saveJob(jobId!)

    },

    onSuccess: async (response) => {

      await queryClient.invalidateQueries({
        queryKey: ['saved-jobs', userId],
      })

      toast.success(response.message)

    },

    onError: (error) => {
      toast.error(getApiError(error))
    },

  })


  if (!jobId) {
    return (
      <div className="p-8 text-zinc-400">
        Invalid job identifier.
      </div>
    )
  }


  if (jobQuery.isPending) {

    return (
      <div className="flex min-h-[60vh] items-center justify-center">

        <LoaderCircle
          size={36}
          className="animate-spin text-indigo-400"
        />

      </div>
    )

  }


  if (jobQuery.isError || !jobQuery.data) {

    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8">

        <AlertCircle className="mb-4 text-red-400" />

        <h2 className="text-xl font-semibold">
          Unable to load job
        </h2>

        <p className="mt-2 text-zinc-400">
          {getApiError(jobQuery.error)}
        </p>

        <Link
          to="/jobs"
          className="mt-5 inline-block rounded-lg bg-indigo-600 px-5 py-3 text-sm"
        >
          Back to Job Explorer
        </Link>

      </div>
    )

  }


  const job = jobQuery.data

  const match = matchQuery.data

  const skills = job.skills
    ?.split(',')
    .map((skill) => skill.trim())
    .filter(Boolean) ?? []

  const applicationUrl =
    getSafeUrl(job.application_url) ??
    getSafeUrl(job.source_url)


  return (

    <div className="mx-auto max-w-350 space-y-7">


      {/* Back navigation */}

      <Link
        to="/jobs"
        className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-indigo-400"
      >

        <ArrowLeft size={18} />

        Back to Job Explorer

      </Link>


      {/* Job heading */}

      <section className="rounded-2xl border border-zinc-800 bg-[#111115] p-7">

        <div className="flex flex-wrap items-start justify-between gap-5">

          <div className="flex items-start gap-5">

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400">

              <Building2 size={32} />

            </div>

            <div>

              <h1 className="text-3xl font-bold">
                {job.title}
              </h1>

              <p className="mt-2 text-lg text-zinc-400">
                {job.company}
              </p>

              <div className="mt-4 flex flex-wrap gap-5 text-sm text-zinc-400">

                <span className="flex items-center gap-2">

                  <MapPin size={16} />

                  {job.location || 'Not specified'}

                </span>

                <span className="flex items-center gap-2">

                  <BriefcaseBusiness size={16} />

                  {job.employment_type?.replaceAll('_', ' ') ||
                    'Not specified'}

                </span>

                <span className="flex items-center gap-2">

                  <Clock3 size={16} />

                  {job.experience_level || 'Not specified'}

                </span>

              </div>

            </div>

          </div>


          {/* Save and apply buttons */}

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              onClick={() => saveMutation.mutate()}
              disabled={
                saveMutation.isPending ||
                !savedJobsQuery.isSuccess
              }
              aria-pressed={isSaved}
              className={`flex items-center gap-2 rounded-xl border px-5 py-3 text-sm transition disabled:opacity-50 ${
                isSaved
                  ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-400'
                  : 'border-zinc-700 text-zinc-300'
              }`}
            >

              <Bookmark
                size={18}
                fill={isSaved ? 'currentColor' : 'none'}
              />

              {isSaved ? 'Saved' : 'Save Job'}

            </button>

            {applicationUrl && job.is_active && (

              <a
                href={applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium transition hover:bg-indigo-500"
              >

                Apply Now

                <ExternalLink size={17} />

              </a>

            )}

            {job.is_active && (

            <Link
                to={`/applications?jobId=${job.id}`}
                className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-sm font-medium text-emerald-400 transition hover:bg-emerald-500/20"
            >

                <BriefcaseBusiness size={17} />

                Track Application

            </Link>

            )}

          </div>

        </div>

      </section>


      {/* Main content */}

      <div className="grid items-start gap-6 xl:grid-cols-[1.3fr_1fr]">


        {/* Left column */}

        <div className="space-y-6">


          {/* Description */}

          <section className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

            <h2 className="mb-5 text-xl font-semibold">
              Job Description
            </h2>

            <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-400">

              {job.description}

            </p>

          </section>


          {/* Required skills */}

          <section className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

            <h2 className="mb-5 text-xl font-semibold">
              Required Skills
            </h2>

            {skills.length > 0 ? (

              <div className="flex flex-wrap gap-3">

                {skills.map((skill, index) => (

                  <span
                    key={`${skill}-${index}`}
                    className="rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-4 py-2 text-sm text-indigo-300"
                  >

                    {skill}

                  </span>

                ))}

              </div>

            ) : (

              <p className="text-sm text-zinc-500">
                No specific skills were extracted from this job.
              </p>

            )}

          </section>


          {/* Experience requirements */}

          <section className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

            <h2 className="mb-5 text-xl font-semibold">
              Experience Requirements
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">

              <div className="rounded-xl bg-[#0b0b0d] p-4">

                <p className="text-sm text-zinc-500">
                  Minimum experience
                </p>

                <p className="mt-2 font-semibold">
                  {formatYears(job.min_experience_years)}
                </p>

              </div>

              <div className="rounded-xl bg-[#0b0b0d] p-4">

                <p className="text-sm text-zinc-500">
                  Maximum experience
                </p>

                <p className="mt-2 font-semibold">
                  {formatYears(job.max_experience_years)}
                </p>

              </div>

            </div>

          </section>

        </div>


        {/* Right column */}

        <div className="space-y-6">


          {/* Resume compatibility */}

          <section className="rounded-2xl border border-indigo-500/20 bg-[#111115] p-6">

            <div className="mb-5 flex items-center gap-3">

              <Target className="text-indigo-400" />

              <h2 className="text-xl font-semibold">
                Resume Compatibility
              </h2>

            </div>

            <p className="mb-5 text-sm leading-relaxed text-zinc-400">

              Compare your current resume against this job's
              skills and experience requirements.

            </p>

            <button
              type="button"
              disabled={matchQuery.isFetching}
              onClick={() => matchQuery.refetch()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium transition hover:bg-indigo-500 disabled:opacity-50"
            >

              {matchQuery.isFetching ? (

                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />

              ) : (

                <Sparkles size={18} />

              )}

              {matchQuery.isFetching
                ? 'Analyzing compatibility...'
                : match
                  ? 'Recalculate Match'
                  : 'Check Resume Compatibility'}

            </button>


            {/* Matching error */}

            {matchQuery.isError && (

              <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">

                <p className="text-sm text-amber-300">

                  {getApiError(matchQuery.error)}

                </p>

                <Link
                  to="/resume"
                  className="mt-3 inline-block text-sm text-indigo-400 underline"
                >

                  Manage your resume

                </Link>

              </div>

            )}


            {/* Matching results */}

            {match && !matchQuery.isError && (

              <div className="mt-6 space-y-5">


                {/* Overall score */}

                <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-7 text-center">

                  <BrainCircuit
                    size={36}
                    className="mx-auto mb-4 text-indigo-400"
                  />

                  <p className="text-sm text-zinc-400">
                    Overall Compatibility
                  </p>

                  <h3 className="mt-3 text-5xl font-bold text-indigo-400">

                    {formatScore(match.overall_match_score)}

                  </h3>

                  <p className="mt-3 text-xs text-zinc-500">
                    Based on available skills and experience information
                  </p>

                </div>


                {/* Individual scores */}

                <div className="grid gap-3 sm:grid-cols-2">

                  <ScoreCard
                    title="Skill Match"
                    score={match.skill_match_score}
                  />

                  <ScoreCard
                    title="Experience Match"
                    score={match.experience_score}
                  />

                </div>


                {/* Matched skills */}

                <div className="rounded-xl border border-zinc-800 p-4">

                  <h3 className="mb-4 flex items-center gap-2 font-medium text-emerald-400">

                    <CheckCircle2 size={18} />

                    Matched Skills

                  </h3>

                  <div className="flex flex-wrap gap-2">

                    {(match.matched_skills ?? []).map(
                      (skill, index) => (

                        <span
                          key={`${skill}-${index}`}
                          className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300"
                        >

                          {skill}

                        </span>

                      )
                    )}

                    {!match.matched_skills?.length && (

                      <p className="text-sm text-zinc-500">
                        No matching skills identified.
                      </p>

                    )}

                  </div>

                </div>


                {/* Missing skills */}

                <div className="rounded-xl border border-zinc-800 p-4">

                  <h3 className="mb-4 flex items-center gap-2 font-medium text-amber-400">

                    <AlertCircle size={18} />

                    Missing Skills

                  </h3>

                  <div className="flex flex-wrap gap-2">

                    {(match.missing_skills ?? []).map(
                      (skill, index) => (

                        <span
                          key={`${skill}-${index}`}
                          className="rounded-full bg-amber-500/10 px-3 py-1.5 text-xs text-amber-300"
                        >

                          {skill}

                        </span>

                      )
                    )}

                    {!match.missing_skills?.length && (

                      <p className="text-sm text-zinc-500">

                        {match.skills_available
                          ? 'No missing skills identified.'
                          : 'Job skill requirements are unavailable.'}

                      </p>

                    )}

                  </div>

                </div>


                {/* Experience analysis */}

                <div className="space-y-4 rounded-xl border border-zinc-800 p-4">

                  <h3 className="font-semibold">
                    Experience Analysis
                  </h3>

                  <div className="flex justify-between gap-4 text-sm">

                    <span className="text-zinc-500">
                      Your experience
                    </span>

                    <span>
                      {formatYears(match.candidate_experience_years)}
                    </span>

                  </div>

                  <div className="flex justify-between gap-4 text-sm">

                    <span className="text-zinc-500">
                      Required minimum
                    </span>

                    <span>
                      {formatYears(match.required_experience_min_years)}
                    </span>

                  </div>

                  <div className="flex justify-between gap-4 text-sm">

                    <span className="text-zinc-500">
                      Required maximum
                    </span>

                    <span>
                      {formatYears(match.required_experience_max_years)}
                    </span>

                  </div>

                  <div className="flex justify-between gap-4 text-sm">

                    <span className="text-zinc-500">
                      Experience fit
                    </span>

                    <span className="capitalize text-indigo-400">

                      {String(match.experience_fit ?? 'Unknown')
                        .replaceAll('_', ' ')}

                    </span>

                  </div>

                </div>


                {/* Matching explanation */}

                {match.note && (

                  <div className="rounded-xl bg-indigo-500/5 p-4 text-sm leading-relaxed text-zinc-400">

                    {match.note}

                  </div>

                )}

              </div>

            )}

            <p className="mt-5 text-xs leading-relaxed text-zinc-500">

              Compatibility scores are estimates based on resume
              information and extracted job requirements.
              They do not guarantee employer selection.

            </p>

          </section>


          {/* Source information */}

          <section className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

            <h2 className="mb-4 font-semibold">
              Job Information
            </h2>

            <div className="space-y-4 text-sm">

              <div className="flex justify-between">

                <span className="text-zinc-500">
                  Source
                </span>

                <span className="capitalize">
                  {job.source}
                </span>

              </div>

              <div className="flex justify-between">

                <span className="text-zinc-500">
                  Posted date
                </span>

                <span>

                  {job.posted_at
                    ? new Date(job.posted_at).toLocaleDateString('en-IN')
                    : 'Not specified'}

                </span>

              </div>

              <div className="flex justify-between">

                <span className="text-zinc-500">
                  Status
                </span>

                <span className={
                  job.is_active
                    ? 'text-emerald-400'
                    : 'text-red-400'
                }>

                  {job.is_active ? 'Active' : 'Inactive'}

                </span>

              </div>

            </div>

          </section>

        </div>

      </div>

    </div>

  )

}