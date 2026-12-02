
import { useState, useEffect, useCallback } from 'react'

import {
  Routes,
  Route,
  Navigate,
  Outlet,
  useSearchParams,
  useLocation,
  useOutlet
} from 'react-router-dom'

import {
  AnimatePresence,
  motion,
  useReducedMotion
} from 'framer-motion'

import { AuthProvider, useAuth } from './context/AuthContext'

// ==========================================
// PAGES
// ==========================================

import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import TrackerPage from './pages/TrackerPage'
import MyTracks from './pages/MyTracks'
import Library from './pages/Library'
import LibraryDetail from './pages/LibraryDetail'
import CalendarPage from './pages/CalendarPage'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import FindFriends from './pages/FindFriends'
import FriendRequests from './pages/FriendRequests'

// ==========================================
// COMPONENTS
// ==========================================

import { Skeleton } from './components/ui/Skeleton'
import { ToastContainer } from './components/ui/Toast'
import { FloatingNav } from './components/layout/FloatingNav'
import { SplashScreen } from './components/layout/SplashScreen'
import Tutorial from './components/Tutorial'
import InviteModal from './components/InviteModal'

// ==========================================
// PAGE TRANSITIONS
// ==========================================

function AnimatedProtectedOutlet() {
  const location = useLocation()
  const outlet = useOutlet()
  const shouldReduceMotion = useReducedMotion()

  const enterDuration = shouldReduceMotion ? 0 : 0.075

  return (
    <div className="grid w-full min-w-0">

      <AnimatePresence
        mode="sync"
        initial={false}
      >
        <motion.div
          key={location.pathname}
          className="relative w-full min-w-0"
          style={{
            gridArea: '1 / 1'
          }}
          initial={{
            opacity: shouldReduceMotion ? 1 : 0,
            y: shouldReduceMotion ? 0 : 3
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          exit={{
            opacity: 0,
            y: shouldReduceMotion ? 0 : -2,
            pointerEvents: 'none'
          }}
          transition={{
            opacity: {
              duration: enterDuration,
              ease: 'easeOut'
            },
            y: {
              duration: enterDuration,
              ease: 'easeOut'
            }
          }}
        >
          {outlet}
        </motion.div>
      </AnimatePresence>

    </div>
  )
}

// ==========================================
// PROTECTED LAYOUT
// ==========================================

function ProtectedLayout() {
  const { user, loading } = useAuth()
  const [searchParams] = useSearchParams()

  const isNewUser = searchParams.get('welcome') === 'true'

  const triggerNewTracker = useCallback(() => {
    window.dispatchEvent(
      new CustomEvent('open-create-tracker')
    )
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center">
        <Skeleton className="h-8 w-64" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="flex flex-col min-h-screen w-full min-w-0 max-w-full relative pb-32 overflow-x-clip">

      <main className="flex-1 w-full min-w-0 max-w-full relative overflow-x-clip">
        <AnimatedProtectedOutlet />
      </main>

      <FloatingNav
        onPlusClick={triggerNewTracker}
      />

      <Tutorial forceStart={isNewUser} />

    </div>
  )
}

// ==========================================
// PUBLIC LAYOUT
// ==========================================

function PublicLayout() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton className="h-8 w-64" />
      </div>
    )
  }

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

  const closeInviteModal = useCallback(() => {
    setIsInviteModalOpen(false)
  }, [])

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
            path="/find-friends"
            element={<FindFriends />}
          />

          <Route
            path="/friend-requests"
            element={<FriendRequests />}
          />

          <Route
            path="/tracks"
            element={<MyTracks />}
          />

          <Route
            path="/tracker/:id"
            element={<TrackerPage />}
          />

          <Route
            path="/library"
            element={<Library />}
          />

          <Route
            path="/library/:id"
            element={<LibraryDetail />}
          />

          <Route
            path="/calendar"
            element={<CalendarPage />}
          />

          <Route
            path="/settings"
            element={<Settings />}
          />

          <Route
            path="/profile"
            element={<Profile />}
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

      <InviteModal
        open={isInviteModalOpen}
        onClose={closeInviteModal}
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
