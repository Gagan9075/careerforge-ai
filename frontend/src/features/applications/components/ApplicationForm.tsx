import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  X,
  LoaderCircle,
  CalendarDays,
} from 'lucide-react'

import { toast } from 'sonner'

import type { Job } from '../../jobs/jobs.types'

import {
  APPLICATION_STATUSES,
} from '../applications.types'

import type {
  Application,
  ApplicationCreate,
  ApplicationUpdate,
} from '../applications.types'


interface ApplicationFormProps {

  application?: Application

  jobs: Job[]

  existingJobIds: string[]

  initialJobId?: string

  isSaving: boolean

  jobsLoading: boolean

  onClose: () => void

  onCreate: (data: ApplicationCreate) => void

  onUpdate: (
    id: string,
    data: ApplicationUpdate
  ) => void

}


const inputClass =
  'w-full rounded-xl border border-zinc-800 bg-[#0b0b0d] px-4 py-3 text-sm outline-none focus:border-indigo-500'


function toLocalInput(value?: string | null): string {

  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const offset = date.getTimezoneOffset() * 60000

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16)

}


function toISOString(value: string): string | null {

  if (!value) return null

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? null
    : date.toISOString()

}


export default function ApplicationForm({

  application,
  jobs,
  existingJobIds,
  initialJobId,
  isSaving,
  jobsLoading,
  onClose,
  onCreate,
  onUpdate,

}: ApplicationFormProps) {

  const isEditing = Boolean(application)

  const [jobId, setJobId] = useState(
    application?.job_id ?? initialJobId ?? ''
  )

  const [status, setStatus] = useState(
    application?.status ?? 'applied'
  )

  const [notes, setNotes] = useState(
    application?.notes ?? ''
  )

  const [appliedAt, setAppliedAt] = useState(() =>
    toLocalInput(
      application?.applied_at ?? new Date().toISOString()
    )
  )

  const [followUpAt, setFollowUpAt] = useState(
    toLocalInput(application?.follow_up_at)
  )

  const [interviewAt, setInterviewAt] = useState(
    toLocalInput(application?.interview_at)
  )


  function handleSubmit(event: FormEvent<HTMLFormElement>) {

    event.preventDefault()

    if (followUpAt && !toISOString(followUpAt)) {
      toast.error('Enter a valid follow-up date')
      return
    }

    if (interviewAt && !toISOString(interviewAt)) {
      toast.error('Enter a valid interview date')
      return
    }


    // Update an existing application.

    if (application) {

      const data: ApplicationUpdate = {}

      if (status !== application.status) {
        data.status = status
      }

      if (notes !== (application.notes ?? '')) {
        data.notes = notes
      }

      if (followUpAt !== toLocalInput(application.follow_up_at)) {
        data.follow_up_at = toISOString(followUpAt)
      }

      if (interviewAt !== toLocalInput(application.interview_at)) {
        data.interview_at = toISOString(interviewAt)
      }

      if (Object.keys(data).length === 0) {
        onClose()
        return
      }

      onUpdate(application.id, data)

      return

    }


    // Create a new application.

    if (!jobId) {

      toast.error('Select a job first')

      return

    }

    if (!jobs.some((job) => job.id === jobId)) {

      toast.error('The selected job is not available')

      return

    }

    if (existingJobIds.includes(jobId)) {

      toast.error('You are already tracking this job')

      return

    }

    const appliedDate = toISOString(appliedAt)

    if (!appliedDate) {

      toast.error('Enter a valid application date')

      return

    }

    onCreate({

      job_id: jobId,

      status,

      applied_at: appliedDate,

      notes: notes.trim() || null,

      follow_up_at: toISOString(followUpAt),

    })

  }


  const hasCustomStatus = !APPLICATION_STATUSES.some(
    (item) => item.value === status
  )


  return (

    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="application-form-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-800 bg-[#111115] p-7 shadow-2xl"
      >

        <div className="mb-6 flex items-center justify-between">

          <h2
            id="application-form-title"
            className="text-xl font-semibold"
          >

            {isEditing
              ? 'Edit Application'
              : 'Track New Application'}

          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close application form"
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800"
          >

            <X size={21} />

          </button>

        </div>


        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >


          {/* Job selection */}

          {isEditing ? (

            <div className="rounded-xl border border-zinc-800 bg-[#0b0b0d] p-4">

              <h3 className="font-semibold">
                {application?.title || 'Unlinked job'}
              </h3>

              <p className="mt-1 text-sm text-zinc-400">
                {application?.company || 'Company unavailable'}
              </p>

            </div>

          ) : (

            <div>

              <label
                htmlFor="application-job"
                className="mb-2 block text-sm text-zinc-400"
              >

                Select Job

              </label>

              <select
                id="application-job"
                value={jobId}
                onChange={(event) => setJobId(event.target.value)}
                required
                disabled={jobsLoading}
                className={inputClass}
              >

                <option value="">

                  {jobsLoading
                    ? 'Loading available jobs...'
                    : 'Choose a job'}

                </option>

                {jobs.map((job) => (

                  <option
                    key={job.id}
                    value={job.id}
                    disabled={existingJobIds.includes(job.id)}
                  >

                    {job.title} — {job.company}
                    {existingJobIds.includes(job.id)
                      ? ' (Already tracked)'
                      : ''}

                  </option>

                ))}

              </select>

            </div>

          )}


          {/* Status */}

          <div>

            <label
              htmlFor="application-status"
              className="mb-2 block text-sm text-zinc-400"
            >

              Application Status

            </label>

            <select
              id="application-status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className={inputClass}
            >

              {hasCustomStatus && (

                <option value={status}>
                  {status}
                </option>

              )}

              {APPLICATION_STATUSES.map((item) => (

                <option
                  key={item.value}
                  value={item.value}
                >

                  {item.label}

                </option>

              ))}

            </select>

          </div>


          {/* Application date */}

          <div>

            <label
              htmlFor="applied-at"
              className="mb-2 block text-sm text-zinc-400"
            >

              Application Date

            </label>

            <input
              id="applied-at"
              type="datetime-local"
              value={appliedAt}
              onChange={(event) => setAppliedAt(event.target.value)}
              required
              disabled={isEditing}
              className={inputClass}
            />

            {isEditing && (

              <p className="mt-2 text-xs text-zinc-500">
                The original application date cannot be edited.
              </p>

            )}

          </div>


          {/* Follow-up date */}

          <div>

            <label
              htmlFor="follow-up-at"
              className="mb-2 block text-sm text-zinc-400"
            >

              Follow-up Date

            </label>

            <input
              id="follow-up-at"
              type="datetime-local"
              value={followUpAt}
              onChange={(event) => setFollowUpAt(event.target.value)}
              className={inputClass}
            />

          </div>


          {/* Interview date */}

          {isEditing && (

            <div>

              <label
                htmlFor="interview-at"
                className="mb-2 block text-sm text-zinc-400"
              >

                Interview Date and Time

              </label>

              <input
                id="interview-at"
                type="datetime-local"
                value={interviewAt}
                onChange={(event) => setInterviewAt(event.target.value)}
                className={inputClass}
              />

              <div className="mt-3 flex items-start gap-2 rounded-xl bg-indigo-500/10 p-3 text-xs leading-relaxed text-indigo-300">

                <CalendarDays size={18} className="shrink-0" />

                Future interviews automatically receive a
                reminder scheduled 24 hours before the interview.

              </div>

            </div>

          )}


          {/* Notes */}

          <div>

            <label
              htmlFor="application-notes"
              className="mb-2 block text-sm text-zinc-400"
            >

              Notes

            </label>

            <textarea
              id="application-notes"
              rows={4}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Recruiter details, interview preparation, feedback..."
              className={inputClass}
            />

          </div>


          {/* Form actions */}

          <div className="flex justify-end gap-3 pt-3">

            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl border border-zinc-700 px-5 py-3 text-sm"
            >

              Cancel

            </button>

            <button
              type="submit"
              disabled={isSaving || (!isEditing && jobsLoading)}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium hover:bg-indigo-500 disabled:opacity-50"
            >

              {isSaving && (

                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />

              )}

              {isEditing
                ? 'Save Changes'
                : 'Track Application'}

            </button>

          </div>

        </form>

      </div>

    </div>

  )

}