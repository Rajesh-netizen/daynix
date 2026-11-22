
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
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
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      authEventVersion.current += 1

      if (!mounted) return

      setSession(newSession)
      setUser(newSession?.user ?? null)
      setLoading(false)
    })

    // Restore the existing session.
    const initialVersion = authEventVersion.current

    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!mounted) return

        if (error) {
          console.error('Session initialization error:', error)
        }

        // Do not overwrite a newer authentication event.
        if (authEventVersion.current === initialVersion) {
          const currentSession = data?.session ?? null

          setSession(currentSession)
          setUser(currentSession?.user ?? null)
        }

        setLoading(false)
      })
      .catch((error) => {
        if (!mounted) return

        console.error('Unable to restore session:', error)
        setLoading(false)
      })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const signUp = (credentials) =>
    supabase.auth.signUp(credentials)

  const signIn = (credentials) =>
    supabase.auth.signInWithPassword(credentials)

  const signOut = () =>
    supabase.auth.signOut()

  const value = useMemo(() => ({
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut
  }), [user, session, loading])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}
