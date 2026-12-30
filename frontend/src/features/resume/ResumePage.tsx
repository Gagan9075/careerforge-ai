import { useRef, useState } from 'react'

import type {
  FormEvent,
  DragEvent,
} from 'react'

import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { Link } from 'react-router-dom'

import {
  FileText,
  UploadCloud,
  LoaderCircle,
  Save,
  RotateCcw,
  UserRound,
  BrainCircuit,
  Target,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'

import { toast } from 'sonner'

import { useAuthStore } from '../../stores/auth.store'
import { getApiError } from '../../lib/api-error'

import { profileService } from '../profile/profile.service'
import { resumeService } from './resume.service'

import ResumeEditor from './components/ResumeEditor'
import ResumePreview from './components/ResumePreview'

import {
  emptyResumeForm,
  toResumeForm,
  toResumePayload,
  getResumeCompletion,
} from './types'

import type {
  Resume,
  ResumeFormData,
  ResumeUploadResponse,
} from './types'


function ResumeWorkspace({
  resume,
}: {
  resume: Resume | null
}) {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()

  const fileInput = useRef<HTMLInputElement>(null)

  const [savedResume, setSavedResume] =
    useState<Resume | null>(resume)

  const [form, setForm] =
    useState<ResumeFormData>(
      () => resume
        ? toResumeForm(resume)
        : { ...emptyResumeForm },
    )

  const [busy, setBusy] = useState(false)
  const [reloadRequired, setReloadRequired] = useState(false)
  const [dragging, setDragging] = useState(false)

  const [uploadReport, setUploadReport] =
    useState<ResumeUploadResponse | null>(null)

  const savedForm = savedResume
    ? toResumeForm(savedResume)
    : emptyResumeForm

  const isDirty =
    JSON.stringify(form) !== JSON.stringify(savedForm)

  const completion = getResumeCompletion(form)

  function updateField(
    field: keyof ResumeFormData,
    value: string,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  function applySavedResume(data: Resume) {
    setSavedResume(data)
    setForm(toResumeForm(data))

    queryClient.setQueryData(
      ['resume', user?.id],
      data,
    )

    void queryClient.invalidateQueries({
      queryKey: ['dashboard', user?.id],
    })
  }

  async function handleSave(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (busy || reloadRequired) return

    if (form.title.trim().length < 2) {
      toast.error('Please enter a resume title')
      return
    }

    setBusy(true)

    try {
      const payload = toResumePayload(form)

      const data = savedResume
        ? await resumeService.updateResume(payload)
        : await resumeService.createResume(payload)

      applySavedResume(data)

      toast.success('Resume saved successfully')

    } catch (error) {
      toast.error(getApiError(error))

    } finally {
      setBusy(false)
    }
  }

  async function handleUpload(file: File) {
    if (busy || reloadRequired) return

    const extension = file.name
      .split('.')
      .pop()
      ?.toLowerCase()

    if (!['pdf', 'docx'].includes(extension ?? '')) {
      toast.error('Only PDF and DOCX files are supported')
      return
    }

    if (file.size === 0) {
      toast.error('The selected file is empty')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be 5 MB or less')
      return
    }

    if (savedResume || isDirty) {
      const confirmed = window.confirm(
        'Uploading a new resume will replace your current resume and unsaved changes. Continue?',
      )

      if (!confirmed) return
    }

    setBusy(true)

    try {
      const report =
        await resumeService.uploadResume(file)

      setUploadReport(report)

      try {
        const latestResume =
          await resumeService.getMyResume()

        if (!latestResume) {
          throw new Error('Resume could not be retrieved')
        }

        applySavedResume(latestResume)

        toast.success('Resume uploaded and parsed successfully')

      } catch {
        setReloadRequired(true)

        toast.warning(
          'Resume was uploaded. Refresh the page to load the imported content before editing.',
        )
      }

    } catch (error) {
      toast.error(getApiError(error))

    } finally {
      setBusy(false)
    }
  }

  async function importProfile() {
    if (busy || reloadRequired) return

    setBusy(true)

    try {
      const profile =
        await profileService.getMyProfile()

      const education = profile
        ? [
            profile.degree,
            profile.college,
            profile.graduation_year?.toString(),
          ].filter(Boolean).join(' | ')
        : ''

      setForm((previous) => ({
        ...previous,

        title: previous.title ||
          `${user?.full_name ?? 'Professional'} Resume`.slice(0, 150),

        name: previous.name ||
          user?.full_name || '',

        email: previous.email ||
          user?.email || '',

        phone: previous.phone ||
          profile?.phone || '',

        location: previous.location ||
          profile?.location || '',

        summary: previous.summary ||
          profile?.bio || '',

        skills: previous.skills ||
          profile?.skills || '',

        education: previous.education ||
          education,
      }))

      toast.success('Available profile information imported')

    } catch (error) {
      toast.error(getApiError(error))

    } finally {
      setBusy(false)
    }
  }

  function handleDrop(
    event: DragEvent<HTMLDivElement>,
  ) {
    event.preventDefault()

    setDragging(false)

    const file = event.dataTransfer.files[0]

    if (file) {
      void handleUpload(file)
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">

      {/* Page header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold">
            Resume Manager
          </h1>

          <p className="mt-2 text-zinc-400">
            Build and manage your professional resume.
          </p>
        </div>

        <button
          type="button"
          disabled={busy || reloadRequired}
          onClick={() => void importProfile()}
          className="flex items-center gap-2 rounded-xl border border-zinc-700 px-5 py-3 text-sm hover:bg-zinc-800 disabled:opacity-50"
        >
          <UserRound size={17} />
          Import from profile
        </button>

      </div>


      {/* Resume overview */}

      <section className="grid gap-5 md:grid-cols-3">

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">

          <FileText
            size={25}
            className="mb-4 text-indigo-400"
          />

          <p className="text-sm text-zinc-400">
            Resume status
          </p>

          <h2 className="mt-2 text-xl font-semibold">
            {reloadRequired
              ? 'Refresh required'
              : savedResume
                ? 'Created'
                : 'Not created'}
          </h2>

        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">

          <p className="text-sm text-zinc-400">
            Resume completion
          </p>

          <h2 className="my-3 text-3xl font-bold text-indigo-400">
            {completion}%
          </h2>

          <div
            role="progressbar"
            aria-label="Resume completion"
            aria-valuenow={completion}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-zinc-800"
          >
            <div
              className="h-full rounded-full bg-indigo-500 transition-all"
              style={{ width: `${completion}%` }}
            />
          </div>

        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">

          <CheckCircle2
            size={25}
            className="mb-4 text-emerald-400"
          />

          <p className="text-sm text-zinc-400">
            Changes
          </p>

          <h2 className="mt-2 text-xl font-semibold">
            {isDirty
              ? 'Unsaved'
              : savedResume
                ? 'All changes saved'
                : 'New draft'}
          </h2>

        </div>

      </section>


      {/* Upload section */}

      <section className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">

        <h2 className="text-xl font-semibold">
          Upload existing resume
        </h2>

        <input
          ref={fileInput}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]

            event.target.value = ''

            if (file) {
              void handleUpload(file)
            }
          }}
        />

        <div
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}

          onDragLeave={() => setDragging(false)}

          onDrop={handleDrop}

          className={`rounded-2xl border-2 border-dashed p-10 text-center transition ${
            dragging
              ? 'border-indigo-500 bg-indigo-500/10'
              : 'border-zinc-700 bg-zinc-950/50'
          }`}
        >

          <UploadCloud
            size={45}
            className="mx-auto mb-4 text-indigo-400"
          />

          <h3 className="font-semibold">
            Drag and drop your resume here
          </h3>

          <p className="mt-2 text-sm text-zinc-500">
            PDF or DOCX files, maximum 5 MB
          </p>

          <button
            type="button"
            disabled={busy || reloadRequired}
            onClick={() => fileInput.current?.click()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium hover:bg-indigo-500 disabled:opacity-50"
          >

            {busy ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <UploadCloud size={17} />
            )}

            Choose resume

          </button>

        </div>

        <p className="text-xs text-amber-400">
          Uploading a new document replaces the existing resume.
        </p>

        {uploadReport && (
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">

            <h3 className="mb-2 font-semibold text-emerald-400">
              Resume parsing report
            </h3>

            <p className="mb-4 break-words text-sm text-zinc-400">
              {uploadReport.original_filename}
            </p>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">

              {Object.entries(
                uploadReport.parsed_sections,
              ).map(([section, detected]) => (
                <div
                  key={section}
                  className={`flex items-center gap-2 rounded-lg p-3 text-sm capitalize ${
                    detected
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-zinc-800 text-zinc-500'
                  }`}
                >

                  {detected ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <AlertCircle size={16} />
                  )}

                  {section}

                </div>
              ))}

            </div>

          </div>
        )}

      </section>


      {/* Resume editor and preview */}

      <div className="grid items-start gap-6 xl:grid-cols-2">

        <form
          onSubmit={handleSave}
          className="min-w-0 space-y-6"
        >

          <ResumeEditor
            form={form}
            onChange={updateField}
            disabled={busy || reloadRequired}
          />

          <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/95 p-4 backdrop-blur">

            <p
              className={`text-sm ${
                isDirty
                  ? 'text-amber-400'
                  : 'text-zinc-500'
              }`}
            >
              {isDirty
                ? 'You have unsaved changes'
                : 'No unsaved changes'}
            </p>

            <div className="flex gap-3">

              <button
                type="button"
                disabled={busy || !isDirty || reloadRequired}
                onClick={() => setForm(savedForm)}
                className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-3 text-sm disabled:opacity-50"
              >
                <RotateCcw size={16} />
                Discard
              </button>

              <button
                type="submit"
                disabled={
                  busy ||
                  reloadRequired ||
                  (!!savedResume && !isDirty)
                }
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold hover:bg-indigo-500 disabled:opacity-50"
              >

                {busy ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={17} />
                )}

                {savedResume
                  ? 'Save changes'
                  : 'Create resume'}

              </button>

            </div>

          </div>

        </form>

        <div className="min-w-0">

          <ResumePreview form={form} />

        </div>

      </div>


      {/* Analysis actions */}

      {savedResume && (
        <section className="grid gap-5 md:grid-cols-2">

          <Link
            to="/ai-analysis"
            className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-6 transition hover:border-indigo-500"
          >
            <BrainCircuit
              className="mb-4 text-indigo-400"
              size={28}
            />

            <h2 className="font-semibold">
              AI Resume Analysis
            </h2>

            <p className="mt-2 text-sm text-zinc-400">
              Get intelligent feedback and recommendations.
            </p>
          </Link>

          <Link
            to="/ats"
            className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6 transition hover:border-emerald-500"
          >
            <Target
              className="mb-4 text-emerald-400"
              size={28}
            />

            <h2 className="font-semibold">
              ATS Analyzer
            </h2>

            <p className="mt-2 text-sm text-zinc-400">
              Evaluate your resume compatibility.
            </p>
          </Link>

          <p className="text-xs text-zinc-500 md:col-span-2">
            Save your changes before generating a new analysis.
            Previous analysis results may reflect an older resume.
          </p>

        </section>
      )}

    </div>
  )
}


export default function ResumePage() {
  const userId = useAuthStore(
    (state) => state.user?.id,
  )

  const query = useQuery({
    queryKey: ['resume', userId],
    queryFn: resumeService.getMyResume,
    enabled: !!userId,
    retry: false,
    staleTime: 30_000,
  })

  if (query.isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">

        <LoaderCircle
          size={34}
          className="animate-spin text-indigo-400"
        />

      </div>
    )
  }

  if (query.isError) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">

        <AlertCircle
          size={35}
          className="mx-auto mb-4 text-red-400"
        />

        <h2 className="text-xl font-semibold">
          Unable to load resume
        </h2>

        <p className="mt-3 text-sm text-zinc-400">
          {getApiError(query.error)}
        </p>

        <button
          onClick={() => void query.refetch()}
          className="mt-5 rounded-xl bg-indigo-600 px-5 py-3"
        >
          Try again
        </button>

      </div>
    )
  }

  return (
    <ResumeWorkspace
      key={userId}
      resume={query.data ?? null}
    />
  )
}