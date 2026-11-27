
import { useState } from 'react'
import { Navigate } from 'react-router-dom'

import {
  HeartPulse,
  BrainCircuit,
  ShieldCheck,
  CalendarCheck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  LogOut
} from 'lucide-react'

import useAuth from '../hooks/useAuth'

const features = [
  {
    icon: BrainCircuit,
    title: 'Intelligent Risk Assessment',
    description:
      'Identify patients requiring additional care coordination.'
  },
  {
    icon: ShieldCheck,
    title: 'Clinician-reviewed Care Plans',
    description:
      'Keep qualified clinicians in control of decisions.'
  },
  {
    icon: CalendarCheck,
    title: 'Coordinated Follow-up Care',
    description:
      'Track approved post-discharge activities.'
  }
]

export default function Login() {
  const {
    login,
    logout,
    loading,
    session,
    isAuthenticated,
    error: authError
  } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] =
    useState(false)

  const [submitting, setSubmitting] =
    useState(false)

  const [error, setError] = useState('')

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSubmitting(true)

    try {
      await login(email, password)
    } catch (error) {
      setError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLogout() {
    try {
      await logout()
      setError('')
      setPassword('')
    } catch (error) {
      setError(error.message)
    }
  }

  return (
    <div className="grid min-h-screen
      bg-white lg:grid-cols-2">

      {/* Branding Panel */}

      <section className="relative hidden
        flex-col justify-between overflow-hidden
        bg-sidebar p-12 text-white lg:flex
        xl:p-16">

        <div className="pointer-events-none
          absolute -right-32 -top-32 h-96 w-96
          rounded-full bg-teal-500/10 blur-3xl"
        />

        <div className="relative flex
          items-center gap-4">

          <div className="rounded-2xl
            bg-white/10 p-3">

            <HeartPulse
              size={38}
              className="text-teal-300"
            />

          </div>

          <div>
            <h1 className="text-2xl font-bold">
              CareBridge AI
            </h1>

            <p className="mt-1 text-xs
              text-slate-300">
              Intelligent Hospital Care Coordination
            </p>
          </div>

        </div>

        <div className="relative my-16">

          <p className="mb-5 text-xs
            font-semibold uppercase
            tracking-[0.2em] text-teal-300">

            AI-Powered Care Coordination

          </p>

          <h2 className="max-w-xl text-4xl
            font-bold leading-tight xl:text-5xl">

            Better care begins
            before discharge.

          </h2>

          <p className="mt-6 max-w-lg
            text-base leading-relaxed
            text-slate-300">

            Predict Early. Coordinate Better.
            Care Beyond Discharge.

          </p>

          <div className="mt-12 space-y-7">

            {features.map(feature => {
              const Icon = feature.icon

              return (
                <div
                  key={feature.title}
                  className="flex items-start gap-4"
                >

                  <div className="rounded-xl
                    bg-white/10 p-3">

                    <Icon
                      size={24}
                      className="text-teal-300"
                    />

                  </div>

                  <div>
                    <h3 className="font-semibold">
                      {feature.title}
                    </h3>

                    <p className="mt-1 text-sm
                      leading-relaxed text-slate-300">
                      {feature.description}
                    </p>
                  </div>

                </div>
              )
            })}

          </div>

        </div>

        <div className="relative border-t
          border-white/10 pt-6">

          <p className="text-sm text-slate-300">
            CareBridge AI — Proof of Concept
          </p>

          <p className="mt-2 text-xs
            text-slate-400">

            Synthetic demonstration data only.
            Not for clinical use.

          </p>

        </div>

      </section>

      {/* Login Panel */}

      <section className="flex min-h-screen
        items-center justify-center p-6
        sm:p-12">

        <div className="w-full max-w-md">

          <div className="mb-10 flex
            items-center gap-3 lg:hidden">

            <HeartPulse
              size={36}
              className="text-primary"
            />

            <span className="text-xl font-bold">
              CareBridge AI
            </span>

          </div>

          <div className="mb-8">

            <h2 className="text-3xl
              font-bold text-slate-900">

              Welcome Back

            </h2>

            <p className="mt-3 text-sm
              text-slate-500">

              Sign in to your hospital workspace.

            </p>

          </div>

          {(error || authError) && (
            <div
              role="alert"
              className="mb-5 rounded-lg
                border border-red-200
                bg-red-50 p-4 text-sm
                text-red-700"
            >
              {error || authError}
            </div>
          )}

          {session && !loading &&
            !isAuthenticated ? (
              <div className="space-y-4">

                <p className="text-sm
                  text-slate-600">

                  This account does not have an
                  authorized hospital staff profile.

                </p>

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center
                    justify-center gap-2 rounded-lg
                    bg-primary px-4 py-3
                    text-white"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>

              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-6"
              >

                <label className="block
                  text-sm font-medium
                  text-slate-700">

                  Email Address

                  <div className="relative mt-2">

                    <Mail
                      size={19}
                      className="absolute left-4
                        top-3.5 text-slate-400"
                    />

                    <input
                      type="email"
                      value={email}
                      onChange={event =>
                        setEmail(event.target.value)
                      }
                      placeholder="Enter your email"
                      autoComplete="username"
                      required
                      className="w-full rounded-xl
                        border border-slate-300
                        py-3 pl-12 pr-4
                        text-sm outline-none
                        focus:border-primary
                        focus:ring-2
                        focus:ring-teal-100"
                    />

                  </div>

                </label>

                <label className="block
                  text-sm font-medium
                  text-slate-700">

                  Password

                  <div className="relative mt-2">

                    <LockKeyhole
                      size={19}
                      className="absolute left-4
                        top-3.5 text-slate-400"
                    />

                    <input
                      type={
                        showPassword
                          ? 'text'
                          : 'password'
                      }
                      value={password}
                      onChange={event =>
                        setPassword(event.target.value)
                      }
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                      className="w-full rounded-xl
                        border border-slate-300
                        py-3 pl-12 pr-12
                        text-sm outline-none
                        focus:border-primary
                        focus:ring-2
                        focus:ring-teal-100"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(
                          previous => !previous
                        )
                      }
                      aria-label={
                        showPassword
                          ? 'Hide password'
                          : 'Show password'
                      }
                      className="absolute right-4
                        top-3.5 text-slate-400"
                    >
                      {showPassword
                        ? <EyeOff size={19} />
                        : <Eye size={19} />
                      }
                    </button>

                  </div>

                </label>

                <button
                  type="submit"
                  disabled={submitting || loading}
                  className="flex w-full items-center
                    justify-center gap-3 rounded-xl
                    bg-primary py-3.5 text-sm
                    font-semibold text-white
                    transition-colors
                    hover:bg-primary-dark
                    disabled:opacity-50"
                >

                  {submitting || loading ? (
                    <>
                      <LoaderCircle
                        size={19}
                        className="animate-spin"
                      />
                      Please wait...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight size={18} />
                    </>
                  )}

                </button>

              </form>
            )}

          <div className="mt-8 flex
            items-center gap-3 rounded-xl
            border border-slate-200
            bg-slate-50 p-4">

            <ShieldCheck
              size={24}
              className="shrink-0 text-primary"
            />

            <p className="text-xs
              leading-relaxed text-slate-500">

              Access is restricted to authorized
              hospital personnel. Contact your
              administrator for account access.

            </p>

          </div>

          <p className="mt-10 text-center
            text-xs text-slate-400">

            CareBridge AI | Hospital Care Coordination

          </p>

        </div>

      </section>

    </div>
  )
}
