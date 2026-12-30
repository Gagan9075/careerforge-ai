import { Outlet } from 'react-router-dom'
import {
  Sparkles,
  BrainCircuit,
  Target,
  TrendingUp,
  BriefcaseBusiness,
} from 'lucide-react'

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#09090b] text-white lg:grid lg:grid-cols-2">

      <div className="relative hidden overflow-hidden border-r border-white/10 bg-[#10101a] p-12 lg:flex lg:flex-col lg:justify-between">

        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />

        <div className="relative flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-3">
            <Sparkles size={25} />
          </div>

          <span className="text-2xl font-bold">
            CareerForge AI
          </span>
        </div>

        <div className="relative space-y-8">

          <div className="inline-flex rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-sm text-indigo-300">
            AI-Powered Career Intelligence
          </div>

          <h1 className="text-5xl font-bold leading-tight xl:text-6xl">
            Build your future.
            <br />
            <span className="text-indigo-400">
              Accelerate your career.
            </span>
          </h1>

          <p className="max-w-lg text-lg leading-relaxed text-zinc-400">
            Your intelligent career companion for resume
            optimization, job discovery and professional growth.
          </p>

          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: BrainCircuit, label: 'AI Resume Analysis' },
              { icon: Target, label: 'Intelligent Job Matching' },
              { icon: BriefcaseBusiness, label: 'Application Tracking' },
              { icon: TrendingUp, label: 'Career Intelligence' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <Icon className="mb-3 text-indigo-400" />
                <p className="text-sm font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-sm text-zinc-500">
          CareerForge AI — Your career, intelligently engineered.
        </p>
      </div>

      <div className="flex min-h-screen items-center justify-center p-6">
        <Outlet />
      </div>
    </div>
  )
}