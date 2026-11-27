
import {
  useState,
  useEffect
} from 'react'

import { AuthContext } from './authContext'
import { supabase } from '../services/supabase'

import {
  signIn,
  signOut,
  getProfile
} from '../services/auth.service'

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    let requestId = 0

    async function synchronizeSession(nextSession) {
      const currentRequest = ++requestId

      if (!active) return

      setSession(nextSession)
      setProfile(null)
      setError('')

      if (!nextSession?.user) {
        setLoading(false)
        return
      }

      setLoading(true)

      try {
        const staffProfile = await getProfile(
          nextSession.user.id
        )

        if (
          active &&
          currentRequest === requestId
        ) {
          setProfile(staffProfile)
        }
      } catch (error) {
        if (
          active &&
          currentRequest === requestId
        ) {
          setError(error.message)
          setProfile(null)
        }
      } finally {
        if (
          active &&
          currentRequest === requestId
        ) {
          setLoading(false)
        }
      }
    }

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        if (event === 'TOKEN_REFRESHED') {
          if (active) {
            setSession(nextSession)
          }

          return
        }

        setTimeout(() => {
          if (active) {
            synchronizeSession(nextSession)
          }
        }, 0)
      }
    )

    return () => {
      active = false
      requestId += 1
      subscription.unsubscribe()
    }
  }, [])

  async function login(email, password) {
    setError('')

    try {
      return await signIn(email, password)
    } catch (error) {
      setError(error.message)
      throw error
    }
  }

  async function logout() {
    await signOut()

    setSession(null)
    setProfile(null)
    setError('')
  }

  const role = profile?.role || null

  const isAuthenticated = Boolean(
    session?.user &&
    profile &&
    session.user.id === profile.id
  )

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user || null,
        profile,
        role,
        loading,
        error,
        isAuthenticated,
        isClinician: role === 'clinician',
        isCoordinator: role === 'coordinator',
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
