import { useState } from 'react'

import { Link, useSearchParams } from 'react-router-dom'

import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'

import {
  ClipboardList,
  BriefcaseBusiness,
  CalendarDays,
  Trophy,
  Plus,
  Search,
  Pencil,
  Trash2,
  LoaderCircle,
  AlertCircle,
  ArrowUpRight,
  Clock3,
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'

import { toast } from 'sonner'

import { useAuthStore } from '../../stores/auth.store'
import { getApiError } from '../../lib/api-error'

import { jobsService } from '../jobs/jobs.service'

import { applicationsService } from './applications.service'

import {
  APPLICATION_STATUSES,
  getStatusLabel,
  getStatusColor,
} from './applications.types'

import type {
  Application,
  ApplicationCreate,
  ApplicationUpdate,
} from './applications.types'

import ApplicationForm from './components/ApplicationForm'


function formatDate(value?: string | null): string {

  if (!value) return 'Not scheduled'

  return new Date(value).toLocaleString('en-IN', {

    dateStyle: 'medium',

    timeStyle: 'short',

  })

}


function StatCard({
  title,
  count,
  icon: Icon,
  color,
}: {
  title: string
  count: number
  icon: LucideIcon
  color: string
}) {

  return (

    <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

      <div className="flex items-center justify-between">

        <p className="text-sm text-zinc-400">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${color}`}>

          <Icon size={21} />

        </div>

      </div>

      <h2 className="mt-4 text-3xl font-bold">

        {count}

      </h2>

    </div>

  )

}


export default function ApplicationsPage() {

  const userId = useAuthStore((state) => state.user?.id)

  const queryClient = useQueryClient()

  const [searchParams, setSearchParams] = useSearchParams()

  const initialJobId = searchParams.get('jobId') ?? undefined

  const [showCreate, setShowCreate] = useState(false)

  const [editingApplication, setEditingApplication] =
    useState<Application | undefined>()

  const [search, setSearch] = useState('')

  const [statusFilter, setStatusFilter] = useState('all')

  const [deleteTarget, setDeleteTarget] =
    useState<Application | null>(null)


  const applicationsQuery = useQuery({

    queryKey: ['applications', userId],

    queryFn: applicationsService.getApplications,

    enabled: Boolean(userId),

    retry: false,

  })


  const applications = applicationsQuery.data ?? []


  const createFormOpen =
    (showCreate || Boolean(initialJobId)) &&
    !editingApplication


  const jobsQuery = useQuery({

    queryKey: ['application-jobs', userId],

    queryFn: jobsService.getJobs,

    enabled: createFormOpen && Boolean(userId),

    retry: false,

  })


  function closeForm() {

    setShowCreate(false)

    setEditingApplication(undefined)

    if (initialJobId) {

      const next = new URLSearchParams(searchParams)

      next.delete('jobId')

      setSearchParams(next, { replace: true })

    }

  }


  async function refreshApplications() {

    await Promise.all([

      queryClient.invalidateQueries({
        queryKey: ['applications', userId],
      }),

      queryClient.invalidateQueries({
        queryKey: ['dashboard', userId],
      }),

      queryClient.invalidateQueries({
        queryKey: ['notifications', userId],
      }),

    ])

  }


  // Create application.

  const createMutation = useMutation({

    mutationFn: (data: ApplicationCreate) =>
      applicationsService.createApplication(data),

    onSuccess: async () => {

      await refreshApplications()

      closeForm()

      toast.success('Application added successfully')

    },

    onError: (error) => {

      toast.error(getApiError(error))

    },

  })


  // Update application.

  const updateMutation = useMutation({

    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: ApplicationUpdate
    }) => applicationsService.updateApplication(id, data),

    onSuccess: async () => {

      await refreshApplications()

      closeForm()

      toast.success('Application updated successfully')

    },

    onError: (error) => {

      toast.error(getApiError(error))

    },

  })


  // Delete application.

  const deleteMutation = useMutation({

    mutationFn: applicationsService.deleteApplication,

    onSuccess: async (response) => {

      await refreshApplications()

      setDeleteTarget(null)

      toast.success(response.message)

    },

    onError: (error) => {

      toast.error(getApiError(error))

    },

  })


  // Filter applications.

  const visibleApplications = applications.filter(
    (application) => {

      const keyword = search.toLowerCase().trim()

      const matchesSearch = [
        application.title,
        application.company,
        application.notes,
      ].some((value) =>
        value?.toLowerCase().includes(keyword)
      ) || !keyword

      const matchesStatus =
        statusFilter === 'all' ||
        application.status === statusFilter

      return matchesSearch && matchesStatus

    }
  )


  // Identify upcoming scheduled events.

  const referenceTime = applicationsQuery.dataUpdatedAt

  const upcomingInterviews = applications
    .filter((application) => {

      return Boolean(application.interview_at) &&
        new Date(application.interview_at!).getTime() >
          referenceTime

    })
    .sort((a, b) =>
      new Date(a.interview_at!).getTime() -
      new Date(b.interview_at!).getTime()
    )


  const upcomingFollowUps = applications
    .filter((application) => {

      return Boolean(application.follow_up_at) &&
        new Date(application.follow_up_at!).getTime() >
          referenceTime

    })
    .sort((a, b) =>
      new Date(a.follow_up_at!).getTime() -
      new Date(b.follow_up_at!).getTime()
    )


  if (applicationsQuery.isPending) {

    return (

      <div className="flex min-h-[60vh] items-center justify-center">

        <LoaderCircle
          size={36}
          className="animate-spin text-indigo-400"
        />

      </div>

    )

  }


  if (applicationsQuery.isError) {

    return (

      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8">

        <AlertCircle className="mb-3 text-red-400" />

        <h2 className="text-xl font-semibold">
          Unable to load applications
        </h2>

        <p className="mt-2 text-zinc-400">

          {getApiError(applicationsQuery.error)}

        </p>

        <button
          onClick={() => applicationsQuery.refetch()}
          className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm"
        >

          Try Again

        </button>

      </div>

    )

  }


  return (

    <div className="mx-auto max-w-400 space-y-7">


      {/* Header */}

      <section className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold">
            Application Tracker
          </h1>

          <p className="mt-2 text-zinc-400">

            Manage your applications, interviews and recruitment progress.

          </p>

        </div>

        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium hover:bg-indigo-500"
        >

          <Plus size={18} />

          Add Application

        </button>

      </section>


      {/* Statistics */}

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Applications"
          count={applications.length}
          icon={ClipboardList}
          color="bg-indigo-500/10 text-indigo-400"
        />

        <StatCard
          title="Applied"
          count={
            applications.filter(
              (item) => item.status === 'applied'
            ).length
          }
          icon={BriefcaseBusiness}
          color="bg-blue-500/10 text-blue-400"
        />

        <StatCard
          title="Upcoming Interviews"
          count={upcomingInterviews.length}
          icon={CalendarDays}
          color="bg-amber-500/10 text-amber-400"
        />

        <StatCard
          title="Offers"
          count={
            applications.filter(
              (item) =>
                item.status === 'offer' ||
                item.status === 'accepted'
            ).length
          }
          icon={Trophy}
          color="bg-emerald-500/10 text-emerald-400"
        />

      </section>


      {/* Search and filter */}

      <section className="flex flex-wrap gap-4 rounded-2xl border border-zinc-800 bg-[#111115] p-5">

        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-zinc-800 bg-[#0b0b0d] px-4">

          <Search size={18} className="text-zinc-500" />

          <input
            aria-label="Search applications"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by job, company or notes..."
            className="w-full bg-transparent py-3.5 text-sm outline-none"
          />

        </div>

        <select
          aria-label="Filter application status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
          className="rounded-xl border border-zinc-800 bg-[#0b0b0d] px-4 py-3 text-sm"
        >

          <option value="all">
            All Statuses
          </option>

          {APPLICATION_STATUSES.map((item) => (

            <option key={item.value} value={item.value}>

              {item.label}

            </option>

          ))}

        </select>

      </section>


      {/* Applications table */}

      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#111115]">

        <div className="border-b border-zinc-800 p-6">

          <h2 className="text-xl font-semibold">
            My Applications
          </h2>

          <p className="mt-1 text-sm text-zinc-500">

            {visibleApplications.length} applications

          </p>

        </div>


        {visibleApplications.length === 0 ? (

          <div className="py-16 text-center">

            <ClipboardList
              size={42}
              className="mx-auto mb-4 text-zinc-600"
            />

            <h3 className="font-semibold">

              {applications.length
                ? 'No matching applications'
                : 'Start tracking your job applications'}

            </h3>

            <p className="mt-2 text-sm text-zinc-500">

              {applications.length
                ? 'Try changing your search filters.'
                : 'Add your first application from Job Explorer.'}

            </p>

            <Link
              to="/jobs"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm"
            >

              Explore Jobs

              <ArrowUpRight size={16} />

            </Link>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="border-b border-zinc-800 bg-zinc-900/40 text-zinc-500">

                <tr>

                  <th className="whitespace-nowrap px-6 py-4">
                    Job / Company
                  </th>

                  <th className="px-6 py-4">
                    Status
                  </th>

                  <th className="whitespace-nowrap px-6 py-4">
                    Applied Date
                  </th>

                  <th className="whitespace-nowrap px-6 py-4">
                    Interview
                  </th>

                  <th className="px-6 py-4">
                    Actions
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-zinc-800">

                {visibleApplications.map((application) => (

                  <tr
                    key={application.id}
                    className="transition hover:bg-zinc-900/50"
                  >

                    <td className="min-w-52 px-6 py-5">

                      <p className="font-medium">

                        {application.title || 'Unlinked job'}

                      </p>

                      <p className="mt-1 text-xs text-zinc-500">

                        {application.company || 'Company unavailable'}

                      </p>

                    </td>

                    <td className="px-6 py-5">

                      <span className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs ${getStatusColor(application.status)}`}>

                        {getStatusLabel(application.status)}

                      </span>

                    </td>

                    <td className="whitespace-nowrap px-6 py-5 text-zinc-400">

                      {formatDate(application.applied_at)}

                    </td>

                    <td className="whitespace-nowrap px-6 py-5 text-zinc-400">

                      {formatDate(application.interview_at)}

                    </td>

                    <td className="px-6 py-5">

                      <div className="flex gap-3">

                        <button
                          onClick={() =>
                            setEditingApplication(application)
                          }
                          aria-label="Edit application"
                          className="rounded-lg border border-zinc-800 p-2 text-indigo-400 hover:bg-indigo-500/10"
                        >

                          <Pencil size={17} />

                        </button>

                        <button
                          onClick={() =>
                            setDeleteTarget(application)
                          }
                          aria-label="Delete application"
                          className="rounded-lg border border-zinc-800 p-2 text-red-400 hover:bg-red-500/10"
                        >

                          <Trash2 size={17} />

                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>


      {/* Upcoming events */}

      <section className="grid gap-6 xl:grid-cols-2">


        {/* Upcoming interviews */}

        <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

          <h2 className="mb-5 flex items-center gap-3 text-lg font-semibold">

            <CalendarDays className="text-amber-400" />

            Upcoming Interviews

          </h2>

          {upcomingInterviews.length === 0 ? (

            <p className="py-6 text-center text-sm text-zinc-500">

              No upcoming interviews scheduled.

            </p>

          ) : (

            <div className="space-y-3">

              {upcomingInterviews.map((application) => (

                <button
                  key={application.id}
                  onClick={() =>
                    setEditingApplication(application)
                  }
                  className="w-full rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-left hover:bg-amber-500/10"
                >

                  <h3 className="font-medium">

                    {application.title || 'Interview'}

                  </h3>

                  <p className="mt-1 text-sm text-zinc-400">

                    {application.company || 'Company unavailable'}

                  </p>

                  <p className="mt-3 text-sm text-amber-400">

                    {formatDate(application.interview_at)}

                  </p>

                </button>

              ))}

            </div>

          )}

        </div>


        {/* Upcoming follow-ups */}

        <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

          <h2 className="mb-5 flex items-center gap-3 text-lg font-semibold">

            <Clock3 className="text-indigo-400" />

            Upcoming Follow-ups

          </h2>

          {upcomingFollowUps.length === 0 ? (

            <p className="py-6 text-center text-sm text-zinc-500">

              No upcoming follow-ups scheduled.

            </p>

          ) : (

            <div className="space-y-3">

              {upcomingFollowUps.map((application) => (

                <button
                  key={application.id}
                  onClick={() =>
                    setEditingApplication(application)
                  }
                  className="w-full rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 text-left hover:bg-indigo-500/10"
                >

                  <h3 className="font-medium">

                    {application.title || 'Follow-up'}

                  </h3>

                  <p className="mt-1 text-sm text-zinc-400">

                    {application.company || 'Company unavailable'}

                  </p>

                  <p className="mt-3 text-sm text-indigo-400">

                    {formatDate(application.follow_up_at)}

                  </p>

                </button>

              ))}

            </div>

          )}

        </div>

      </section>


      {/* Create or edit application form */}

      {(createFormOpen || editingApplication) && (

        <ApplicationForm
          key={
            editingApplication?.id ??
            initialJobId ??
            'new-application'
          }
          application={editingApplication}
          jobs={jobsQuery.data ?? []}
          initialJobId={initialJobId}
          existingJobIds={applications.flatMap(
            (application) =>
              application.job_id
                ? [application.job_id]
                : []
          )}
          jobsLoading={
            !editingApplication && jobsQuery.isPending
          }
          isSaving={
            createMutation.isPending ||
            updateMutation.isPending
          }
          onClose={closeForm}
          onCreate={(data) =>
            createMutation.mutate(data)
          }
          onUpdate={(id, data) =>
            updateMutation.mutate({ id, data })
          }
        />

      )}


      {/* Delete confirmation */}

      {deleteTarget && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-application-title"
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#111115] p-7"
          >

            <Trash2
              size={30}
              className="mb-4 text-red-400"
            />

            <h2
              id="delete-application-title"
              className="text-xl font-semibold"
            >

              Delete Application?

            </h2>

            <p className="mt-3 text-sm leading-relaxed text-zinc-400">

              This will permanently remove the tracking record
              for {deleteTarget.title || 'this job'} and cancel
              pending interview reminders.

            </p>

            <div className="mt-6 flex justify-end gap-3">

              <button
                disabled={deleteMutation.isPending}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-zinc-700 px-5 py-3 text-sm"
              >

                Cancel

              </button>

              <button
                disabled={deleteMutation.isPending}
                onClick={() =>
                  deleteMutation.mutate(deleteTarget.id)
                }
                className="rounded-xl bg-red-600 px-5 py-3 text-sm hover:bg-red-500 disabled:opacity-50"
              >

                {deleteMutation.isPending
                  ? 'Deleting...'
                  : 'Delete Application'}

              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  )

}