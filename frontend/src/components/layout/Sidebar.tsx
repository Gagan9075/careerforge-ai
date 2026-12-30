import { NavLink } from 'react-router-dom'
import {
  Sparkles,
  LayoutDashboard,
  UserRound,
  FileText,
  BrainCircuit,
  ScanLine,
  BriefcaseBusiness,
  Bookmark,
  ClipboardList,
  Bell,
  Mic,
  Route,
  ChartNoAxesCombined,
  Bot,
  Settings,
  X,
} from 'lucide-react'

const navigation = [
  {
    title: 'WORKSPACE',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { label: 'My Profile', path: '/profile', icon: UserRound },
      { label: 'Resume Manager', path: '/resume', icon: FileText },
      { label: 'AI Resume Analyzer', path: '/ai-analysis', icon: BrainCircuit },
      { label: 'ATS Analyzer', path: '/ats', icon: ScanLine },
    ],
  },
  {
    title: 'CAREER MANAGEMENT',
    items: [
      { label: 'Job Explorer', path: '/jobs', icon: BriefcaseBusiness },
      { label: 'Saved Jobs', path: '/saved-jobs', icon: Bookmark },
      { label: 'Applications', path: '/applications', icon: ClipboardList },
      { label: 'Notifications', path: '/notifications', icon: Bell },
    ],
  },
  {
    title: 'AI INTELLIGENCE',
    items: [
      { label: 'AI Interview', path: '/interviews', icon: Mic },
      { label: 'Learning Roadmap', path: '/roadmap', icon: Route },
      { label: 'Career Analytics', path: '/analytics', icon: ChartNoAxesCombined },
      { label: 'AI Assistant', path: '/assistant', icon: Bot },
    ],
  },
]

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-zinc-800 bg-[#101014] transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >

        <div className="flex h-20 items-center justify-between border-b border-zinc-800 px-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-2.5">
              <Sparkles size={23} />
            </div>

            <div>
              <h1 className="font-bold">CareerForge AI</h1>
              <p className="text-xs text-zinc-500">
                Career Intelligence
              </p>
            </div>
          </div>

          <button
            aria-label="Close sidebar"
            onClick={onClose}
            className="lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
          {navigation.map((group) => (
            <div key={group.title}>

              <p className="mb-3 px-3 text-[10px] font-semibold tracking-widest text-zinc-500">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map(({ label, path, icon: Icon }) => (
                  <NavLink
                    key={path}
                    to={path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                        isActive
                          ? 'bg-indigo-500/15 text-indigo-400'
                          : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    <Icon size={18} />
                    {label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-zinc-800 p-4">
          <NavLink
            to="/settings"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-zinc-400 hover:bg-white/5"
          >
            <Settings size={18} />
            Settings
          </NavLink>

          <p className="mt-3 px-3 text-xs text-zinc-600">
            CareerForge AI · v0.1.0
          </p>
        </div>
      </aside>
    </>
  )
}