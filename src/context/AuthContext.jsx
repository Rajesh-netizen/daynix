
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback
} from 'react'

import { supabase } from '../lib/supabaseClient'

// ==========================================
// AUTH CONTEXT
// ==========================================

const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  // Tracks authentication events to prevent stale
  // session restoration from overwriting newer state.
  const authEventVersion = useRef(0)

  // ==========================================
  // INITIALIZE AUTHENTICATION
  // ==========================================

  useEffect(() => {
    let mounted = true

    // Capture the version BEFORE registering the listener.
    const initialVersion = authEventVersion.current

    // Listen for authentication changes.
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        authEventVersion.current += 1

        if (!mounted) return

        setSession(newSession ?? null)
        setUser(newSession?.user ?? null)
        setLoading(false)
      }
    )

    // Restore the existing Supabase session.
    const restoreSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession()

        if (!mounted) return

        if (error) {
          console.error(
            'Session initialization error:',
            error
          )
        }

        // Only apply the restored session if no newer
        // authentication event has occurred.
        if (
          authEventVersion.current === initialVersion
        ) {
          const currentSession = data?.session ?? null

          setSession(currentSession)
          setUser(currentSession?.user ?? null)
        }

      } catch (error) {
        if (!mounted) return

        console.error(
          'Unable to restore session:',
          error
        )

      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    restoreSession()

    // Cleanup.
    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // ==========================================
  // SIGN UP
  // ==========================================

  const signUp = useCallback((credentials) => {
    return supabase.auth.signUp(credentials)
  }, [])

  // ==========================================
  // SIGN IN
  // ==========================================

  const signIn = useCallback((credentials) => {
    return supabase.auth.signInWithPassword(credentials)
  }, [])

  // ==========================================
  // SIGN OUT
  // ==========================================

  const signOut = useCallback(() => {
    return supabase.auth.signOut()
  }, [])

  // ==========================================
  // AUTH CONTEXT VALUE
  // ==========================================

  const value = useMemo(() => ({
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut
  }), [
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut
  ])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// ==========================================
// USE AUTH HOOK
// ==========================================

export function useAuth() {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    )
  }

  return context
}
