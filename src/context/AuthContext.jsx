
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

const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  const authEventVersion = useRef(0)

  useEffect(() => {
    let mounted = true

    // Listen for authentication changes.
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        authEventVersion.current += 1

        if (!mounted) return

        setSession(newSession)
        setUser(newSession?.user ?? null)
        setLoading(false)
      }
    )

    // Remember the current authentication event version.
    const initialVersion = authEventVersion.current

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

        // Do not overwrite a newer authentication event.
        if (authEventVersion.current === initialVersion) {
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

    // Clean up the authentication listener.
    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Sign up.
  const signUp = useCallback((credentials) => {
    return supabase.auth.signUp(credentials)
  }, [])

  // Sign in.
  const signIn = useCallback((credentials) => {
    return supabase.auth.signInWithPassword(credentials)
  }, [])

  // Sign out.
  const signOut = useCallback(() => {
    return supabase.auth.signOut()
  }, [])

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

export function useAuth() {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    )
  }

  return context
}
