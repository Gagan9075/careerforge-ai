import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'

import { Link } from 'react-router-dom'

import {
  BrainCircuit,
  Target,
  Sparkles,
  LoaderCircle,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  BookOpen,
  FolderKanban,
  FileText,
  ArrowUpRight,
} from 'lucide-react'

import type { ReactNode } from 'react'

import { toast } from 'sonner'

import { useAuthStore } from '../../stores/auth.store'
import { getApiError } from '../../lib/api-error'
import { resumeService } from '../resume/resume.service'

import { analysisService } from './analysis.service'

import type {
  AnalysisMode,
  AIAnalysis,
  ATSAnalysis,
} from './analysis.service'

import {
  getAtsCategories,
  getScoreColor,
  getScoreLabel,
} from './ats-scoring'


function InsightCard({
  title,
  items,
  icon,
  color,
}: {
  title: string
  items: string[]
  icon: ReactNode
  color: string
}) {
  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">

      <div className="mb-5 flex items-center gap-3">

        <div className={`rounded-xl p-3 ${color}`}>
          {icon}
        </div>

        <h2 className="font-semibold">
          {title}
        </h2>

      </div>

      <ul className="space-y-3">

        {items.map((item, index) => (
          <li
            key={index}
            className="flex gap-3 rounded-xl bg-zinc-950/70 p-4 text-sm leading-relaxed text-zinc-300"
          >

            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />

            <span>
              {item}
            </span>

          </li>
        ))}

      </ul>

      {!items.length && (
        <p className="py-5 text-sm text-zinc-500">
          No items reported in this category.
        </p>
      )}

    </section>
  )
}


function AIResults({
  data,
}: {
  data: AIAnalysis
}) {
  return (
    <div className="space-y-6">

      <section className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-7">

        <div className="mb-5 flex items-center gap-3">

          <Sparkles
            size={24}
            className="text-indigo-400"
          />

          <h2 className="text-xl font-semibold">
            Overall AI feedback
          </h2>

        </div>

        <p className="whitespace-pre-wrap leading-relaxed text-zinc-300">
          {data.overall_feedback}
        </p>

      </section>

      <div className="grid gap-6 lg:grid-cols-2">

        <InsightCard
          title="Your strengths"
          items={data.strengths ?? []}
          icon={<CheckCircle2 size={22} />}
          color="bg-emerald-500/10 text-emerald-400"
        />

        <InsightCard
          title="Missing skills"
          items={data.missing_skills ?? []}
          icon={<Target size={22} />}
          color="bg-amber-500/10 text-amber-400"
        />

        <InsightCard
          title="Recommended skills"
          items={data.recommended_skills ?? []}
          icon={<BookOpen size={22} />}
          color="bg-indigo-500/10 text-indigo-400"
        />

        <InsightCard
          title="Project feedback"
          items={data.project_feedback ?? []}
          icon={<FolderKanban size={22} />}
          color="bg-purple-500/10 text-purple-400"
        />

      </div>

      <InsightCard
        title="Improvement suggestions"
        items={data.improvement_suggestions ?? []}
        icon={<TrendingUp size={22} />}
        color="bg-blue-500/10 text-blue-400"
      />

    </div>
  )
}


function ATSResults({
  data,
}: {
  data: ATSAnalysis
}) {
  const categories = getAtsCategories(data)

  const color = getScoreColor(
    data.overall_score,
  )

  return (
    <div className="space-y-6">

      <div className="grid gap-6 xl:grid-cols-3">

        {/* Overall ATS score */}

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-7 text-center">

          <h2 className="text-lg font-semibold">
            Overall ATS score
          </h2>

          <div
            className="mx-auto my-8 flex h-48 w-48 items-center justify-center rounded-full"
            style={{
              background: `conic-gradient(
                ${color} ${data.overall_score}%,
                #27272a 0
              )`,
            }}
          >

            <div className="flex h-[168px] w-[168px] flex-col items-center justify-center rounded-full bg-[#111115]">

              <span
                className="text-5xl font-bold"
                style={{ color }}
              >
                {data.overall_score}
              </span>

              <span className="text-sm text-zinc-500">
                out of 100
              </span>

            </div>

          </div>

          <p
            className="text-xl font-semibold"
            style={{ color }}
          >
            {getScoreLabel(data.overall_score)}
          </p>

          <p className="mt-3 text-sm text-zinc-400">
            Resume content and completeness assessment
          </p>

        </section>


        {/* Weighted score breakdown */}

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-7 xl:col-span-2">

          <h2 className="mb-6 text-lg font-semibold">
            ATS score breakdown
          </h2>

          <div className="space-y-5">

            {categories.map((category) => (

              <div key={category.key}>

                <div className="mb-2 flex items-center justify-between text-sm">

                  <span className="text-zinc-400">
                    {category.label}
                  </span>

                  <span className="font-semibold">
                    {category.value} / {category.max}
                  </span>

                </div>

                <div className="h-2 overflow-hidden rounded-full bg-zinc-800">

                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${category.percentage}%`,
                      backgroundColor: getScoreColor(
                        category.percentage,
                      ),
                    }}
                  />

                </div>

              </div>
            ))}

          </div>

        </section>

      </div>

      <div className="grid gap-6 lg:grid-cols-2">

        <InsightCard
          title="Resume strengths"
          items={data.strengths ?? []}
          icon={<CheckCircle2 size={22} />}
          color="bg-emerald-500/10 text-emerald-400"
        />

        <InsightCard
          title="Areas for improvement"
          items={data.improvements ?? []}
          icon={<TrendingUp size={22} />}
          color="bg-amber-500/10 text-amber-400"
        />

      </div>

      <div className="rounded-xl border border-zinc-800 p-4 text-sm text-zinc-500">
        This score is based on resume content and completeness.
        Actual applicant tracking systems may evaluate resumes
        differently.
      </div>

    </div>
  )
}


export default function AnalysisPage({
  mode,
}: {
  mode: AnalysisMode
}) {

  const isAI = mode === 'ai'

  const userId = useAuthStore(
    (state) => state.user?.id,
  )

  const queryClient = useQueryClient()

  const analysisKey = [
    'analysis',
    mode,
    userId,
  ]

  const resumeQuery = useQuery({
    queryKey: ['resume', userId],
    queryFn: resumeService.getMyResume,
    enabled: !!userId,
    retry: false,
  })

  const analysisQuery = useQuery({
    queryKey: analysisKey,
    queryFn: () =>
      analysisService.getAnalysis(mode),
    enabled: !!userId && !!resumeQuery.data,
    retry: false,
    staleTime: 0,
    refetchOnMount: 'always',
  })

  const mutation = useMutation({

    mutationFn: () => {

      if (!resumeQuery.data) {
        throw new Error('Resume not available')
      }

      return analysisService.generateAnalysis(
        mode,
        resumeQuery.data.id,
      )
    },

    retry: false,

    onSuccess: (data) => {

      queryClient.setQueryData(
        analysisKey,
        data,
      )

      void queryClient.invalidateQueries({
        queryKey: ['dashboard', userId],
      })

      toast.success(
        isAI
          ? 'AI analysis completed'
          : 'ATS analysis completed',
      )
    },

    onError: (error) => {
      toast.error(getApiError(error))
    },
  })


  if (resumeQuery.isPending) {

    return (
      <div className="flex min-h-[60vh] items-center justify-center">

        <LoaderCircle
          size={35}
          className="animate-spin text-indigo-400"
        />

      </div>
    )
  }


  if (resumeQuery.isError) {

    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8">

        <h2 className="font-semibold">
          Unable to load resume
        </h2>

        <p className="mt-3 text-sm text-zinc-400">
          {getApiError(resumeQuery.error)}
        </p>

        <button
          onClick={() => void resumeQuery.refetch()}
          className="mt-5 rounded-lg bg-indigo-600 px-5 py-3"
        >
          Try again
        </button>

      </div>
    )
  }


  if (!resumeQuery.data) {

    return (
      <div className="flex min-h-[65vh] items-center justify-center">

        <div className="max-w-md text-center">

          <FileText
            size={50}
            className="mx-auto mb-5 text-indigo-400"
          />

          <h1 className="text-2xl font-bold">
            Create your resume first
          </h1>

          <p className="mt-3 text-zinc-400">
            Upload or create a resume before generating
            an analysis.
          </p>

          <Link
            to="/resume"
            className="mt-6 inline-block rounded-xl bg-indigo-600 px-6 py-3"
          >
            Open Resume Manager
          </Link>

        </div>

      </div>
    )
  }


  const analysisLoading = analysisQuery.isFetching

  const loading =
    mutation.isPending || analysisLoading

  const result = analysisQuery.data


  return (
    <div className="mx-auto max-w-[1600px] space-y-6">

      {/* Page header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold">
            {isAI
              ? 'AI Resume Analyzer'
              : 'ATS Analyzer'}
          </h1>

          <p className="mt-2 text-zinc-400">
            {isAI
              ? 'Get intelligent feedback and career recommendations.'
              : 'Evaluate your resume and identify improvement opportunities.'}
          </p>

        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => mutation.mutate()}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold transition hover:bg-indigo-500 disabled:opacity-50"
        >

          {loading ? (

            <LoaderCircle
              size={18}
              className="animate-spin"
            />

          ) : result ? (

            <RefreshCw size={18} />

          ) : (

            <Sparkles size={18} />

          )}

          {mutation.isPending
            ? 'Analyzing...'
            : analysisLoading
              ? 'Loading...'
              : result
                ? 'Regenerate analysis'
                : 'Analyze resume'}

        </button>

      </div>


      {/* Selected resume */}

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">

        <div className="flex items-center gap-4">

          <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
            <FileText size={22} />
          </div>

          <div>

            <p className="text-xs text-zinc-500">
              Current resume
            </p>

            <h2 className="font-semibold">
              {resumeQuery.data.title}
            </h2>

          </div>

        </div>

        <Link
          to="/resume"
          className="flex items-center gap-2 text-sm text-indigo-400"
        >
          Edit resume
          <ArrowUpRight size={16} />
        </Link>

      </section>


      {/* Loading state */}

      {loading && (
        <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-10 text-center">

          <LoaderCircle
            size={36}
            className="mx-auto mb-4 animate-spin text-indigo-400"
          />

          <h2 className="text-lg font-semibold">
            {mutation.isPending
              ? 'Analyzing your resume'
              : 'Loading saved analysis'}
          </h2>

          <p className="mt-3 text-sm text-zinc-400">
            {isAI && mutation.isPending
              ? 'AI analysis may take a minute or two.'
              : 'Please wait while we retrieve your results.'}
          </p>

        </div>
      )}


      {/* Error state */}

      {!loading && analysisQuery.isError && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">

          <AlertCircle className="mb-3 text-red-400" />

          <h2 className="font-semibold">
            Unable to retrieve analysis
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            {getApiError(analysisQuery.error)}
          </p>

          <button
            onClick={() => void analysisQuery.refetch()}
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2"
          >
            Try again
          </button>

        </div>
      )}


      {/* Empty state */}

      {!loading && !result && !analysisQuery.isError && (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 px-6 py-16 text-center">

          {isAI ? (

            <BrainCircuit
              size={55}
              className="mx-auto mb-5 text-indigo-400"
            />

          ) : (

            <Target
              size={55}
              className="mx-auto mb-5 text-indigo-400"
            />

          )}

          <h2 className="text-2xl font-bold">
            Ready to analyze your resume?
          </h2>

          <p className="mx-auto mt-3 max-w-md text-zinc-400">
            Generate an analysis to receive updated insights
            about your saved resume.
          </p>

          <button
            onClick={() => mutation.mutate()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-medium"
          >
            <Sparkles size={18} />
            Start analysis
          </button>

        </section>
      )}


      {/* Analysis results */}

      {!loading && !analysisQuery.isError && result?.kind === 'ai' && (
        <AIResults data={result.data} />
      )}

      {!loading && !analysisQuery.isError && result?.kind === 'ats' && (
        <ATSResults data={result.data} />
      )}

    </div>
  )
}