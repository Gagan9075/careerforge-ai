import { useState } from 'react'

import type { FormEvent } from 'react'

import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'

import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Globe2,
  Database,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'

import { toast } from 'sonner'

import { useAuthStore } from '../../stores/auth.store'
import { getApiError } from '../../lib/api-error'

import { jobsService } from './jobs.service'

import type {
  Job,
  JobSearchParams,
  JobDiscoveryParams,
} from './jobs.types'

import JobCard from './components/JobCard'


export default function JobsPage() {

  const queryClient = useQueryClient()

  const userId = useAuthStore((state) => state.user?.id)


  // Search form state

  const [search, setSearch] = useState('')

  const [location, setLocation] = useState('')

  const [employmentType, setEmploymentType] = useState('')

  const [experience, setExperience] = useState('all')


  // Search results state

  const [filters, setFilters] = useState<JobSearchParams>({
    limit: 50,
  })

  const [mode, setMode] = useState<'stored' | 'live'>(
    'stored'
  )

  const [liveResults, setLiveResults] = useState<Job[]>([])


  // Retrieve stored jobs

  const jobsQuery = useQuery({

    queryKey: ['jobs', userId, filters],

    queryFn: () => jobsService.searchJobs(filters),

    enabled: mode === 'stored',

    staleTime: 30000,

    retry: false,

  })


  // Retrieve the user's saved jobs

  const savedJobsQuery = useQuery({

    queryKey: ['saved-jobs', userId],

    queryFn: jobsService.getSavedJobs,

    enabled: Boolean(userId),

    staleTime: 30000,

    retry: false,

  })


  const savedIds = new Set(
    savedJobsQuery.data?.map((job) => job.job_id) ?? []
  )


  // Live job discovery

  const discoverMutation = useMutation({

    mutationFn: (params: JobDiscoveryParams) =>
      jobsService.discoverJobs(params),

    onSuccess: async (jobs) => {

      setLiveResults(jobs)

      setMode('live')

      await queryClient.invalidateQueries({
        queryKey: ['jobs', userId],
      })

      toast.success(`${jobs.length} job results received`)

    },

    onError: (error) => {

      toast.error(getApiError(error))

    },

  })


  // Save or unsave job

  const saveMutation = useMutation({

    mutationFn: ({
      jobId,
      isSaved,
    }: {
      jobId: string
      isSaved: boolean
    }) => {

      return isSaved
        ? jobsService.unsaveJob(jobId)
        : jobsService.saveJob(jobId)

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


  // Search the database

  function handleSearch(event: FormEvent<HTMLFormElement>) {

    event.preventDefault()

    setMode('stored')

    setFilters({

      search: search.trim() || undefined,

      location: location.trim() || undefined,

      employment_type: employmentType || undefined,

      limit: 50,

    })

  }


  // Discover jobs from Adzuna

  function handleDiscover() {

    if (search.trim().length < 2) {

      toast.error('Enter a job title with at least 2 characters')

      return

    }

    if (location.trim().length === 1) {

      toast.error('Enter a valid location')

      return

    }

    discoverMutation.mutate({

      role: search.trim(),

      location: location.trim() || undefined,

      limit: 50,

    })

  }


  // Reset filters

  function handleReset() {

    setSearch('')

    setLocation('')

    setEmploymentType('')

    setExperience('all')

    setMode('stored')

    setFilters({
      limit: 50,
    })

  }


  // Determine which results to display

  const results = mode === 'live'
    ? liveResults
    : jobsQuery.data ?? []


  // Client-side filtering for experience.
  // The backend does not currently expose an experience filter.

  const visibleJobs = results.filter((job) => {

    if (
      mode === 'live' &&
      employmentType &&
      !job.employment_type
        ?.toLowerCase()
        .includes(employmentType.toLowerCase())
    ) {

      return false

    }

    if (experience === 'all') {

      return true

    }

    const minimum = job.min_experience_years

    if (minimum == null) {

      return false

    }

    return minimum <= Number(experience)

  })


  const isLoading =
    (mode === 'stored' && jobsQuery.isPending) ||
    discoverMutation.isPending


  return (

    <div className="mx-auto max-w-[1600px] space-y-8">


      {/* Page header */}

      <section className="flex flex-wrap items-start justify-between gap-5">

        <div>

          <h1 className="text-3xl font-bold">
            Job Explorer
          </h1>

          <p className="mt-2 text-zinc-400">

            Discover opportunities and find jobs that match your skills.

          </p>

        </div>

        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-300">

          {mode === 'live'
            ? 'Live discovery results'
            : 'Stored job results'}

        </div>

      </section>


      {/* Search panel */}

      <section className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

        <form
          onSubmit={handleSearch}
          className="space-y-5"
        >

          <div className="grid gap-4 lg:grid-cols-2">


            {/* Job title */}

            <div>

              <label
                htmlFor="job-search"
                className="mb-2 block text-sm text-zinc-400"
              >
                Job title or keyword
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-[#0b0b0d] px-4">

                <Search
                  size={19}
                  className="text-zinc-500"
                />

                <input
                  id="job-search"
                  value={search}
                  maxLength={100}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Python Developer, Java, Data Analyst..."
                  className="w-full bg-transparent py-3.5 text-sm outline-none"
                />

              </div>

            </div>


            {/* Location */}

            <div>

              <label
                htmlFor="job-location"
                className="mb-2 block text-sm text-zinc-400"
              >
                Location
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-[#0b0b0d] px-4">

                <MapPin
                  size={19}
                  className="text-zinc-500"
                />

                <input
                  id="job-location"
                  value={location}
                  maxLength={100}
                  onChange={(event) =>
                    setLocation(event.target.value)
                  }
                  placeholder="Bengaluru, Chennai, Hyderabad..."
                  className="w-full bg-transparent py-3.5 text-sm outline-none"
                />

              </div>

            </div>

          </div>


          {/* Filters */}

          <div className="grid gap-4 sm:grid-cols-2">

            <div>

              <label
                htmlFor="employment-type"
                className="mb-2 block text-sm text-zinc-400"
              >

                Employment type

              </label>

              <select
                id="employment-type"
                value={employmentType}
                onChange={(event) =>
                  setEmploymentType(event.target.value)
                }
                className="w-full rounded-xl border border-zinc-800 bg-[#0b0b0d] px-4 py-3 text-sm"
              >

                <option value="">All employment types</option>

                <option value="full">Full-time</option>

                <option value="part">Part-time</option>

                <option value="contract">Contract</option>

                <option value="intern">Internship</option>

                <option value="permanent">Permanent</option>

              </select>

            </div>


            <div>

              <label
                htmlFor="job-experience"
                className="mb-2 block text-sm text-zinc-400"
              >

                Minimum required experience

              </label>

              <select
                id="job-experience"
                value={experience}
                onChange={(event) =>
                  setExperience(event.target.value)
                }
                className="w-full rounded-xl border border-zinc-800 bg-[#0b0b0d] px-4 py-3 text-sm"
              >

                <option value="all">All experience levels</option>

                <option value="0">No experience required</option>

                <option value="1">Up to 1 year</option>

                <option value="3">Up to 3 years</option>

                <option value="5">Up to 5 years</option>

              </select>

            </div>

          </div>


          {/* Action buttons */}

          <div className="flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium transition hover:bg-indigo-500 disabled:opacity-50"
            >

              <Database size={17} />

              Search Jobs

            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={handleDiscover}
              className="flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-6 py-3 text-sm font-medium text-indigo-300 transition hover:bg-indigo-500/20 disabled:opacity-50"
            >

              {discoverMutation.isPending ? (

                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />

              ) : (

                <Globe2 size={17} />

              )}

              Discover Live Jobs

            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={handleReset}
              className="flex items-center gap-2 rounded-xl border border-zinc-800 px-5 py-3 text-sm text-zinc-400 transition hover:text-white disabled:opacity-50"
            >

              <RefreshCw size={15} />

              Reset

            </button>

          </div>

        </form>

      </section>


      {/* Saved jobs error */}

      {savedJobsQuery.isError && (

        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-300">

          Saved job status could not be loaded.

          <button
            onClick={() => savedJobsQuery.refetch()}
            className="ml-3 underline"
          >
            Retry
          </button>

        </div>

      )}


      {/* Results header */}

      <section className="flex items-center justify-between">

        <div>

          <h2 className="text-xl font-semibold">
            Available Opportunities
          </h2>

          {!isLoading && (

            <p className="mt-1 text-sm text-zinc-500">

              Showing {visibleJobs.length} of {results.length} returned jobs

            </p>

          )}

        </div>

      </section>


      {/* Loading state */}

      {isLoading ? (

        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-[#111115]">

          <LoaderCircle
            size={36}
            className="mb-4 animate-spin text-indigo-400"
          />

          <p className="text-zinc-300">

            {discoverMutation.isPending
              ? 'Discovering jobs from Adzuna...'
              : 'Loading available jobs...'}

          </p>

          {discoverMutation.isPending && (

            <p className="mt-2 text-sm text-zinc-500">

              Fetching and processing external job opportunities.

            </p>

          )}

        </div>


      ) : mode === 'stored' && jobsQuery.isError ? (

        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8">

          <AlertCircle className="mb-3 text-red-400" />

          <h3 className="text-lg font-semibold">
            Unable to load jobs
          </h3>

          <p className="mt-2 text-sm text-zinc-400">

            {getApiError(jobsQuery.error)}

          </p>

          <button
            onClick={() => jobsQuery.refetch()}
            className="mt-4 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm"
          >

            Try again

          </button>

        </div>


      ) : visibleJobs.length === 0 ? (

        <div className="rounded-2xl border border-zinc-800 bg-[#111115] py-16 text-center">

          <BriefcaseBusiness
            size={45}
            className="mx-auto mb-4 text-zinc-600"
          />

          <h3 className="text-lg font-semibold">

            No jobs found

          </h3>

          <p className="mt-2 text-sm text-zinc-500">

            Change your filters or discover new opportunities.

          </p>

          <button
            onClick={handleReset}
            className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm"
          >

            Clear filters

          </button>

        </div>


      ) : (

        <section className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">

          {visibleJobs.map((job) => (

            <JobCard
              key={job.id}
              job={job}
              isSaved={savedIds.has(job.id)}
              isSaving={
                saveMutation.isPending ||
                savedJobsQuery.isPending ||
                savedJobsQuery.isError
              }
              onToggleSave={(jobId) =>
                saveMutation.mutate({
                  jobId,
                  isSaved: savedIds.has(jobId),
                })
              }
            />

          ))}

        </section>

      )}

    </div>

  )

}