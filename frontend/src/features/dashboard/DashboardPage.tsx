import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  FileText,
  Target,
  BrainCircuit,
  Sparkles,
  ArrowUpRight,
  LoaderCircle,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

import type { LucideIcon } from 'lucide-react'

import { dashboardService } from './dashboard.service'
import { getApiError } from '../../lib/api-error'
import { useAuthStore } from '../../stores/auth.store'
import { getAtsCategories } from '../analysis/ats-scoring'


interface StatCardProps {
  title: string
  value: string
  description: string
  icon: LucideIcon
  color: string
}


function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6 transition hover:border-zinc-600">

      <div className="flex items-center justify-between">

        <p className="text-sm text-zinc-400">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>

      </div>

      <h2 className="mt-5 text-3xl font-bold">
        {value}
      </h2>

      <p className="mt-2 text-xs text-zinc-500">
        {description}
      </p>

    </div>
  )
}


export default function DashboardPage() {

  const userId = useAuthStore((state) => state.user?.id)

  // Fetch dashboard data from the backend.

  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['dashboard', userId],
    queryFn: dashboardService.getDashboard,
    staleTime: 30000,
    retry: false,
  })


  // Loading state

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle
          className="animate-spin text-indigo-400"
          size={36}
        />
      </div>
    )
  }


  // Error state

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8">

        <AlertCircle className="mb-4 text-red-400" />

        <h2 className="text-xl font-semibold">
          Unable to load dashboard
        </h2>

        <p className="mt-2 text-zinc-400">
          {getApiError(error)}
        </p>

        <button
          onClick={() => refetch()}
          className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5"
        >
          Try again
        </button>

      </div>
    )
  }


  // Extract dashboard data.

  const {
    user,
    resume,
    ats_analysis,
    ai_analysis,
  } = data


  // Normalize ATS category scores.

  const scores = ats_analysis
    ? getAtsCategories(ats_analysis)
    : []


  // AI analysis data.

  const strengths = ai_analysis?.strengths ?? []

  const missingSkills = ai_analysis?.missing_skills ?? []

  const recommendedSkills =
    ai_analysis?.recommended_skills ?? []


  return (
    <div className="mx-auto max-w-[1600px] space-y-8">

      {/* Welcome section */}

      <section className="relative overflow-hidden rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/60 to-[#111115] p-8">

        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-600/20 blur-[100px]" />

        <div className="relative flex flex-wrap items-start justify-between gap-5">

          <div>

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-300">

              <Sparkles size={14} />

              AI Career Intelligence

            </div>

            <h1 className="text-3xl font-bold md:text-4xl">
              Welcome back, {user.full_name.split(' ')[0]}
            </h1>

            <p className="mt-3 max-w-xl text-zinc-400">
              Monitor your career readiness, improve your resume
              and discover your next opportunity.
            </p>

          </div>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm disabled:opacity-50"
          >

            <RefreshCw
              size={16}
              className={isFetching ? 'animate-spin' : ''}
            />

            Refresh

          </button>

        </div>

      </section>


      {/* Overview cards */}

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="ATS Score"
          value={
            ats_analysis
              ? `${ats_analysis.overall_score}/100`
              : '—'
          }
          description={
            ats_analysis
              ? 'Resume compatibility score'
              : 'Analyze your current resume'
          }
          icon={Target}
          color="bg-indigo-500/10 text-indigo-400"
        />

        <StatCard
          title="Resume Status"
          value={resume ? 'Ready' : 'Pending'}
          description={
            resume?.title || 'Upload your first resume'
          }
          icon={FileText}
          color="bg-blue-500/10 text-blue-400"
        />

        <StatCard
          title="AI Analysis"
          value={ai_analysis ? 'Complete' : 'Pending'}
          description="Intelligent resume evaluation"
          icon={BrainCircuit}
          color="bg-purple-500/10 text-purple-400"
        />

        <StatCard
          title="Skill Gaps"
          value={
            ai_analysis
              ? String(missingSkills.length)
              : '—'
          }
          description="Identified improvement opportunities"
          icon={Sparkles}
          color="bg-emerald-500/10 text-emerald-400"
        />

      </section>


      {/* ATS and AI analysis */}

      <section className="grid gap-6 xl:grid-cols-2">


        {/* ATS Performance */}

        <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

          <div className="mb-6 flex items-center justify-between">

            <h2 className="text-xl font-semibold">
              ATS Performance
            </h2>

            <Link
              to="/ats"
              aria-label="Open ATS analyzer"
              className="text-indigo-400"
            >
              <ArrowUpRight size={20} />
            </Link>

          </div>


          {ats_analysis ? (

            <div className="space-y-5">

              {scores.map((score) => {

                const percentage = Math.max(
                  0,
                  Math.min(
                    (score.value / score.max) * 100,
                    100
                  )
                )

                return (

                  <div key={score.label}>

                    <div className="mb-2 flex items-center justify-between text-sm">

                      <span className="text-zinc-400">
                        {score.label}
                      </span>

                      <span className="font-semibold">
                        {score.value} / {score.max}
                      </span>

                    </div>

                    <div
                      className="h-2 overflow-hidden rounded-full bg-zinc-800"
                      role="progressbar"
                      aria-label={score.label}
                      aria-valuenow={percentage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >

                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-400 transition-all"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />

                    </div>

                  </div>

                )

              })}

            </div>

          ) : (

            <div className="py-12 text-center">

              <Target
                className="mx-auto mb-4 text-zinc-600"
                size={40}
              />

              <p className="text-zinc-400">
                No current ATS analysis available.
              </p>

              <p className="mt-2 text-sm text-zinc-500">
                Analyze your latest resume to generate your ATS score.
              </p>

              <Link
                to="/ats"
                className="mt-4 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm transition hover:bg-indigo-500"
              >
                Analyze resume
              </Link>

            </div>

          )}

        </div>


        {/* AI Career Insights */}

        <div className="rounded-2xl border border-zinc-800 bg-[#111115] p-6">

          <div className="mb-6 flex items-center justify-between">

            <h2 className="text-xl font-semibold">
              AI Career Insights
            </h2>

            <Link
              to="/ai-analysis"
              aria-label="Open AI resume analyzer"
              className="text-indigo-400"
            >
              <BrainCircuit size={22} />
            </Link>

          </div>


          {ai_analysis ? (

            <div className="space-y-6">


              {/* Overall feedback */}

              <p className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4 text-sm leading-relaxed text-zinc-300">

                {ai_analysis.overall_feedback}

              </p>


              {/* Strengths */}

              <div>

                <h3 className="mb-3 font-medium text-emerald-400">
                  Your strengths
                </h3>

                <div className="space-y-3">

                  {strengths.map((strength, index) => (

                    <div
                      key={index}
                      className="flex gap-3 text-sm text-zinc-400"
                    >

                      <CheckCircle2
                        size={17}
                        className="shrink-0 text-emerald-400"
                      />

                      {strength}

                    </div>

                  ))}

                  {strengths.length === 0 && (

                    <p className="text-sm text-zinc-500">
                      No strengths identified yet.
                    </p>

                  )}

                </div>

              </div>


              {/* Missing skills */}

              <div>

                <h3 className="mb-3 font-medium text-amber-400">
                  Missing skills
                </h3>

                <div className="flex flex-wrap gap-2">

                  {missingSkills.map((skill, index) => (

                    <span
                      key={index}
                      className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-300"
                    >
                      {skill}
                    </span>

                  ))}

                  {missingSkills.length === 0 && (

                    <p className="text-sm text-zinc-500">
                      No missing skills identified.
                    </p>

                  )}

                </div>

              </div>


              {/* Recommended skills */}

              <div>

                <h3 className="mb-3 font-medium text-indigo-400">
                  Recommended skills
                </h3>

                <div className="flex flex-wrap gap-2">

                  {recommendedSkills.map((skill, index) => (

                    <span
                      key={index}
                      className="rounded-full bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-300"
                    >
                      {skill}
                    </span>

                  ))}

                  {recommendedSkills.length === 0 && (

                    <p className="text-sm text-zinc-500">
                      No skill recommendations available.
                    </p>

                  )}

                </div>

              </div>

            </div>

          ) : (

            <div className="py-12 text-center">

              <BrainCircuit
                className="mx-auto mb-4 text-zinc-600"
                size={40}
              />

              <p className="text-zinc-400">
                No current AI resume analysis available.
              </p>

              <p className="mt-2 text-sm text-zinc-500">
                Generate an analysis for your latest resume.
              </p>

              <Link
                to="/ai-analysis"
                className="mt-4 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm transition hover:bg-indigo-500"
              >
                Start AI analysis
              </Link>

            </div>

          )}

        </div>

      </section>


      {/* Quick actions */}

      <section>

        <h2 className="mb-5 text-xl font-semibold">
          Quick Actions
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {[
            {
              title: 'Manage Resume',
              path: '/resume',
            },
            {
              title: 'Discover Jobs',
              path: '/jobs',
            },
            {
              title: 'Track Applications',
              path: '/applications',
            },
            {
              title: 'Practice Interview',
              path: '/interviews',
            },
          ].map((action) => (

            <Link
              key={action.path}
              to={action.path}
              className="flex items-center justify-between rounded-xl border border-zinc-800 bg-[#111115] p-5 text-sm transition hover:border-indigo-500/50"
            >

              {action.title}

              <ArrowUpRight
                size={18}
                className="text-indigo-400"
              />

            </Link>

          ))}

        </div>

      </section>

    </div>
  )
}