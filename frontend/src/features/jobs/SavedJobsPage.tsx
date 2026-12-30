import { Link } from 'react-router-dom'

import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'

import {
  Bookmark,
  Building2,
  MapPin,
  BriefcaseBusiness,
  Trash2,
  ArrowUpRight,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Clock3,
} from 'lucide-react'

import { toast } from 'sonner'

import { jobsService } from './jobs.service'
import { useAuthStore } from '../../stores/auth.store'
import { getApiError } from '../../lib/api-error'


export default function SavedJobsPage() {

  const userId = useAuthStore((state) => state.user?.id)

  const queryClient = useQueryClient()


  const savedJobsQuery = useQuery({

    queryKey: ['saved-jobs', userId],

    queryFn: jobsService.getSavedJobs,

    enabled: Boolean(userId),

    retry: false,

  })


  const removeMutation = useMutation({

    mutationFn: (jobId: string) =>
      jobsService.unsaveJob(jobId),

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


  const jobs = savedJobsQuery.data ?? []


  return (

    <div className="mx-auto max-w-[1600px] space-y-7">


      {/* Header */}

      <section className="flex flex-wrap items-start justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold">
            Saved Jobs
          </h1>

          <p className="mt-2 text-zinc-400">
            Keep track of opportunities you are interested in.
          </p>

        </div>

        <button
          onClick={() => savedJobsQuery.refetch()}
          disabled={savedJobsQuery.isFetching}
          className="flex items-center gap-2 rounded-xl border border-zinc-800 px-4 py-3 text-sm disabled:opacity-50"
        >

          <RefreshCw
            size={17}
            className={
              savedJobsQuery.isFetching
                ? 'animate-spin'
                : ''
            }
          />

          Refresh

        </button>

      </section>


      {/* Summary */}

      {savedJobsQuery.isSuccess && (

        <section className="grid gap-5 sm:grid-cols-3">

          <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

            <Bookmark className="mb-4 text-indigo-400" />

            <p className="text-sm text-zinc-400">
              Total Saved Jobs
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              {jobs.length}
            </h2>

          </div>

          <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

            <BriefcaseBusiness className="mb-4 text-emerald-400" />

            <p className="text-sm text-zinc-400">
              Active Opportunities
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              {jobs.filter((job) => job.is_active).length}
            </h2>

          </div>

          <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

            <AlertCircle className="mb-4 text-amber-400" />

            <p className="text-sm text-zinc-400">
              Inactive Opportunities
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              {jobs.filter((job) => !job.is_active).length}
            </h2>

          </div>

        </section>

      )}


      {/* Loading */}

      {savedJobsQuery.isPending ? (

        <div className="flex min-h-[300px] items-center justify-center">

          <LoaderCircle
            size={36}
            className="animate-spin text-indigo-400"
          />

        </div>


      ) : savedJobsQuery.isError ? (

        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8">

          <AlertCircle className="mb-3 text-red-400" />

          <h2 className="text-xl font-semibold">
            Unable to load saved jobs
          </h2>

          <p className="mt-2 text-zinc-400">
            {getApiError(savedJobsQuery.error)}
          </p>

          <button
            onClick={() => savedJobsQuery.refetch()}
            className="mt-4 rounded-lg bg-indigo-600 px-5 py-3 text-sm"
          >

            Try Again

          </button>

        </div>


      ) : jobs.length === 0 ? (

        <div className="rounded-2xl border border-zinc-800 bg-[#111115] py-20 text-center">

          <Bookmark
            size={48}
            className="mx-auto mb-5 text-zinc-600"
          />

          <h2 className="text-xl font-semibold">
            No saved jobs yet
          </h2>

          <p className="mt-3 text-sm text-zinc-500">
            Discover opportunities and bookmark jobs for later.
          </p>

          <Link
            to="/jobs"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm"
          >

            Explore Jobs

            <ArrowUpRight size={17} />

          </Link>

        </div>


      ) : (

        <section className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">

          {jobs.map((job) => (

            <article
              key={job.job_id}
              className="flex flex-col rounded-2xl border border-zinc-800 bg-[#111115] p-6 transition hover:border-indigo-500/30"
            >

              <div className="flex items-start justify-between gap-3">

                <div className="flex items-start gap-3">

                  <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">

                    <Building2 size={24} />

                  </div>

                  <div>

                    <h2 className="font-semibold">
                      {job.title}
                    </h2>

                    <p className="mt-1 text-sm text-zinc-400">
                      {job.company}
                    </p>

                  </div>

                </div>

                <button
                  type="button"
                  aria-label="Remove saved job"
                  disabled={removeMutation.isPending}
                  onClick={() =>
                    removeMutation.mutate(job.job_id)
                  }
                  className="rounded-lg border border-zinc-800 p-2.5 text-zinc-500 transition hover:border-red-500/30 hover:text-red-400 disabled:opacity-50"
                >

                  {removeMutation.isPending &&
                  removeMutation.variables === job.job_id ? (

                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />

                  ) : (

                    <Trash2 size={18} />

                  )}

                </button>

              </div>


              {/* Metadata */}

              <div className="my-6 space-y-3 text-sm text-zinc-400">

                <p className="flex items-center gap-2">

                  <MapPin size={16} />

                  {job.location || 'Location not specified'}

                </p>

                <p className="flex items-center gap-2">

                  <BriefcaseBusiness size={16} />

                  {job.employment_type?.replaceAll('_', ' ') ||
                    'Employment type not specified'}

                </p>

                <p className="flex items-center gap-2">

                  <Clock3 size={16} />

                  {job.experience_level ||
                    'Experience not specified'}

                </p>

              </div>


              {/* Job availability */}

              <div className="mb-5 flex items-center justify-between">

                <span className="text-xs capitalize text-zinc-500">
                  Source: {job.source}
                </span>

                <span className={`rounded-full px-3 py-1 text-xs ${
                  job.is_active
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-red-500/10 text-red-400'
                }`}>

                  {job.is_active ? 'Active' : 'Inactive'}

                </span>

              </div>


              {/* Actions */}

              {job.is_active ? (

                <Link
                  to={`/jobs/${job.job_id}`}
                  className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm transition hover:bg-indigo-500"
                >

                  View Job Details

                  <ArrowUpRight size={16} />

                </Link>

              ) : (

                <div className="mt-auto rounded-xl bg-zinc-800 px-4 py-3 text-center text-sm text-zinc-500">

                  Job no longer available

                </div>

              )}

            </article>

          ))}

        </section>

      )}

    </div>

  )

}