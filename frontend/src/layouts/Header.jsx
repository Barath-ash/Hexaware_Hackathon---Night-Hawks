
import { Menu, CircleUserRound } from 'lucide-react'

export default function Header({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex h-16
      items-center justify-between border-b
      border-slate-200 bg-white px-5 lg:px-8">

      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div>
          <p className="text-sm font-semibold">
            Hospital Workspace
          </p>

          <p className="hidden text-xs text-slate-500 sm:block">
            Readmission Risk & Care Coordination
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className="hidden rounded-full bg-teal-50
          px-3 py-1 text-xs font-medium text-primary sm:block">
          Development Preview
        </span>

        <div className="flex items-center gap-2">
          <CircleUserRound
            size={28}
            className="text-primary"
          />

          <div className="hidden md:block">
            <p className="text-sm font-medium">
              Demo User
            </p>

            <p className="text-xs text-slate-500">
              Care Coordinator
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}
