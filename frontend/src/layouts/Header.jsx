
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Menu,
  CircleUserRound,
  LogOut,
  LoaderCircle
} from 'lucide-react'

import useAuth from '../hooks/useAuth'

export default function Header({ onMenuClick }) {
  const { profile, role, logout } = useAuth()
  const navigate = useNavigate()

  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState('')

  const roleName =
    role === 'clinician'
      ? 'Clinician'
      : 'Care Coordinator'

  async function handleLogout() {
    setSigningOut(true)
    setError('')

    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setError(error.message)
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b
      border-slate-200 bg-white">

      <div className="flex h-16 items-center
        justify-between gap-3 px-5 lg:px-8">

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

            <p className="hidden text-xs
              text-slate-500 sm:block">
              Readmission Risk & Care Coordination
            </p>
          </div>

        </div>

        <div className="flex items-center gap-4">

          <span className="hidden rounded-full
            bg-teal-50 px-3 py-1 text-xs
            font-medium text-primary xl:block">
            {roleName}
          </span>

          <div className="flex items-center gap-2">

            <CircleUserRound
              size={28}
              className="text-primary"
            />

            <div className="hidden md:block">
              <p className="text-sm font-medium">
                {profile?.full_name || 'Staff User'}
              </p>

              <p className="text-xs text-slate-500">
                {roleName}
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            aria-label="Logout"
            className="flex items-center gap-2
              rounded-lg border border-red-200
              px-3 py-2 text-sm font-medium
              text-red-600 hover:bg-red-50
              disabled:opacity-50"
          >
            {signingOut ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <LogOut size={17} />
            )}

            <span className="hidden sm:inline">
              {signingOut ? 'Signing out...' : 'Logout'}
            </span>
          </button>

        </div>

      </div>

      {error && (
        <p role="alert" className="bg-red-50
          px-5 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

    </header>
  )
}
