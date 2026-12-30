import { Construction } from 'lucide-react'
import { Link } from 'react-router-dom'

interface PlaceholderPageProps {
  title: string
}

export default function PlaceholderPage({
  title,
}: PlaceholderPageProps) {
  return (
    <div className="flex min-h-[65vh] items-center justify-center">

      <div className="max-w-md text-center">

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-500/10">
          <Construction size={36} className="text-indigo-400" />
        </div>

        <h1 className="text-3xl font-bold">{title}</h1>

        <p className="mt-4 leading-relaxed text-zinc-400">
          This interface is currently under development
          and will be available in an upcoming implementation phase.
        </p>

        <Link
          to="/dashboard"
          className="mt-6 inline-block rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}