
import { useState, useEffect } from 'react'

import {
  Routes,
  Route,
  Navigate,
  Outlet,
  useSearchParams
} from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import useAuth from './hooks/useAuth'

// Pages
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import TrackerPage from './pages/TrackerPage'
import MyTracks from './pages/MyTracks'
import Library from './pages/Library'
import CalendarPage from './pages/CalendarPage'
import Settings from './pages/Settings'

// Components
import { Skeleton } from './components/ui/Skeleton'
import { ToastContainer } from './components/ui/Toast'
import { FloatingNav } from './components/layout/FloatingNav'
import { SplashScreen } from './components/layout/SplashScreen'
import Tutorial from './components/Tutorial'
import InviteModal from './components/InviteModal'

// ==========================================
// PROTECTED LAYOUT
// ==========================================

function ProtectedLayout() {
  const { user, loading } = useAuth()

  // Wait until authentication is initialized.
  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center">
        <Skeleton className="h-8 w-64" />
      </div>
    )
  }

  // Redirect logged-out users to landing page.
  if (!user) {
    return <Navigate to="/" replace />
  }

  const triggerNewTracker = () => {
    window.dispatchEvent(
      new CustomEvent('open-create-tracker')
    )
  }

  return (
    <div className="flex flex-col min-h-screen w-full min-w-0 max-w-full relative pb-32 overflow-x-clip">
      <main className="flex-1 w-full min-w-0 max-w-full relative overflow-x-clip">
        <Outlet />
      </main>

      <FloatingNav onPlusClick={triggerNewTracker} />
    </div>
  )
}

// ==========================================
// PUBLIC LAYOUT
// ==========================================

function PublicLayout() {
  const { user, loading } = useAuth()

  // Wait until authentication is initialized.
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton className="h-8 w-64" />
      </div>
    )
  }

  // Redirect authenticated users to dashboard.
  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

// ==========================================
// MAIN APP CONTENT
// ==========================================

function AppContent() {
  const [showSplash, setShowSplash] = useState(true)

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)

  const [searchParams] = useSearchParams()

  const isNewUser = searchParams.get('welcome') === 'true'

  // Listen for invite modal events.
  useEffect(() => {
    const handleOpenInvite = () => {
      setIsInviteModalOpen(true)
    }

    window.addEventListener(
      'open-invite-modal',
      handleOpenInvite
    )

    return () => {
      window.removeEventListener(
        'open-invite-modal',
        handleOpenInvite
      )
    }
  }, [])

  // Display splash screen before the application.
  if (showSplash) {
    return (
      <SplashScreen
        onComplete={() => setShowSplash(false)}
      />
    )
  }

  return (
    <>
      <Routes>

        {/* PUBLIC ROUTES */}

        <Route element={<PublicLayout />}>
          <Route
            path="/"
            element={<LandingPage />}
          />
        </Route>

        {/* PROTECTED ROUTES */}

        <Route element={<ProtectedLayout />}>

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/tracks"
            element={<MyTracks />}
          />

          <Route
            path="/library"
            element={<Library />}
          />

          <Route
            path="/calendar"
            element={<CalendarPage />}
          />

          <Route
            path="/tracker/:id"
            element={<TrackerPage />}
          />

          <Route
            path="/settings"
            element={<Settings />}
          />

        </Route>

        {/* UNKNOWN ROUTES */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

      {/* GLOBAL COMPONENTS */}

      <ToastContainer />

      <Tutorial forceStart={isNewUser} />

      <InviteModal
        open={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
      />
    </>
  )
}

// ==========================================
// ROOT APP
// ==========================================

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
