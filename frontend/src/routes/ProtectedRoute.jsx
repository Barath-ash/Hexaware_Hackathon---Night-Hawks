
import {
  Navigate,
  Outlet
} from 'react-router-dom'

import {
  HeartPulse,
  LoaderCircle
} from 'lucide-react'

import useAuth from '../hooks/useAuth'

export default function ProtectedRoute() {
  const {
    loading,
    isAuthenticated
  } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen
        flex-col items-center justify-center
        bg-background">

        <HeartPulse
          size={48}
          className="text-primary"
        />

        <LoaderCircle
          size={25}
          className="mt-6 animate-spin
            text-primary"
        />

        <p className="mt-4 text-sm
          text-slate-500">
          Loading hospital workspace...
        </p>

      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
      />
    )
  }

  return <Outlet />
}
