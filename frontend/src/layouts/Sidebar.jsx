
import { NavLink } from 'react-router-dom'
import {
  HeartPulse,
  LayoutDashboard,
  Users,
  ListFilter,
  ClipboardCheck,
  CalendarCheck,
  CircleUserRound,
  X
} from 'lucide-react'

const navigation = [
  {
    name: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard
  },
  {
    name: 'Patients',
    path: '/patients',
    icon: Users
  },
  {
    name: 'Risk Worklist',
    path: '/worklist',
    icon: ListFilter
  },
  {
    name: 'Clinical Review',
    path: '/reviews',
    icon: ClipboardCheck
  },
  {
    name: 'Follow-ups',
    path: '/follow-ups',
    icon: CalendarCheck
  }
]

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen
          w-64 flex-col bg-sidebar text-white
          transition-transform lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-20 items-center gap-3 px-6">
          <HeartPulse size={34} className="text-teal-400" />

          <div>
            <h1 className="text-xl font-bold">
              CareBridge AI
            </h1>

            <p className="text-xs text-slate-400">
              Intelligent Care Coordination
            </p>
          </div>

          <button
            aria-label="Close sidebar"
            onClick={onClose}
            className="ml-auto lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mx-5 border-b border-white/10" />

        <div className="px-4 pt-8">
          <p className="mb-4 px-3 text-xs font-semibold
            tracking-wider text-slate-400">
            WORKSPACE
          </p>

          <nav className="space-y-2">
            {navigation.map(({ name, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg
                  px-4 py-3 text-sm transition-colors
                  ${isActive
                    ? 'bg-primary font-medium text-white'
                    : 'text-slate-300 hover:bg-white/10'
                  }`
                }
              >
                <Icon size={19} />
                <span>{name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="mb-4 rounded-lg border
            border-white/10 bg-white/5 p-3">

            <p className="text-xs font-medium text-teal-300">
              Hackathon Proof of Concept
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Not for clinical use
            </p>
          </div>

          <div className="flex items-center gap-3
            border-t border-white/10 px-2 pt-4">

            <CircleUserRound
              size={32}
              className="text-slate-300"
            />

            <div>
              <p className="text-sm font-medium">
                Care Coordinator
              </p>

              <p className="text-xs text-slate-400">
                Preview session
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
