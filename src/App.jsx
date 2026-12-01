
import { useState, useEffect } from 'react'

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
// DAYNIX PAGE TRANSITIONS
// ==========================================

function AnimatedProtectedOutlet() {
  const location = useLocation()
  const outlet = useOutlet()
  const shouldReduceMotion = useReducedMotion()

  const duration = shouldReduceMotion ? 0.01 : 0.45

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        className="daynix-page-transition relative w-full min-w-0"
        initial={{
          opacity: 0,
          x: shouldReduceMotion ? 0 : 20,
          y: shouldReduceMotion ? 0 : 10,
          scale: shouldReduceMotion ? 1 : 0.985,
          filter: shouldReduceMotion ? 'blur(0px)' : 'blur(6px)',
        }}
        animate={{
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
        }}
        exit={{
          opacity: 0,
          x: shouldReduceMotion ? 0 : -14,
          y: shouldReduceMotion ? 0 : -3,
          scale: shouldReduceMotion ? 1 : 0.992,
          filter: shouldReduceMotion ? 'blur(0px)' : 'blur(4px)',
        }}
        transition={{
          duration,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {!shouldReduceMotion && (
          <motion.div
            aria-hidden="true"
            className="daynix-transition-sweep"
            initial={{
              x: '-120%',
              opacity: 0,
            }}
            animate={{
              x: '240%',
              opacity: [0, 0.55, 0],
            }}
            transition={{
              x: {
                duration: 0.65,
                ease: [0.22, 1, 0.36, 1],
              },
              opacity: {
                duration: 0.65,
                times: [0, 0.45, 1],
                ease: 'easeInOut',
              },
            }}
          />
        )}

        {outlet}
      </motion.div>

      <style>{`
        .daynix-page-transition {
          transform-origin: center center;
          will-change: transform, opacity, filter;
          backface-visibility: hidden;
        }

        .daynix-transition-sweep {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 45%;
          z-index: 20;
          pointer-events: none;

          background: linear-gradient(
            105deg,
            transparent 0%,
            rgba(255, 100, 150, 0.025) 30%,
            rgba(255, 140, 180, 0.13) 50%,
            rgba(255, 100, 150, 0.025) 70%,
            transparent 100%
          );

          filter: blur(18px);
          mix-blend-mode: screen;
        }

        @media (prefers-reduced-motion: reduce) {
          .daynix-page-transition {
            will-change: auto;
          }

          .daynix-transition-sweep {
            display: none;
          }
        }
      `}</style>
    </AnimatePresence>
  )
}

// ==========================================
// PROTECTED LAYOUT
// ==========================================

function ProtectedLayout() {
  const { user, loading } = useAuth()
  const [searchParams] = useSearchParams()

  const isNewUser = searchParams.get('welcome') === 'true'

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

  const triggerNewTracker = () => {
    window.dispatchEvent(
      new CustomEvent('open-create-tracker')
    )
  }

  return (
    <div className="flex flex-col min-h-screen w-full min-w-0 max-w-full relative pb-32 overflow-x-clip">

      <main className="flex-1 w-full min-w-0 max-w-full relative overflow-x-clip">
        <AnimatedProtectedOutlet />
      </main>

      <FloatingNav onPlusClick={triggerNewTracker} />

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

        {/* ==================================
            PUBLIC ROUTES
        ================================== */}

        <Route element={<PublicLayout />}>
          <Route
            path="/"
            element={<LandingPage />}
          />
        </Route>

        {/* ==================================
            PROTECTED ROUTES
        ================================== */}

        <Route element={<ProtectedLayout />}>

          {/* Dashboard */}

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          {/* Social Discovery */}

          <Route
            path="/find-friends"
            element={<FindFriends />}
          />

          {/* Incoming Friend Requests */}

          <Route
            path="/friend-requests"
            element={<FriendRequests />}
          />

          {/* Trackers */}

          <Route
            path="/tracks"
            element={<MyTracks />}
          />

          <Route
            path="/tracker/:id"
            element={<TrackerPage />}
          />

          {/* Library */}

          <Route
            path="/library"
            element={<Library />}
          />

          <Route
            path="/library/:id"
            element={<LibraryDetail />}
          />

          {/* Calendar */}

          <Route
            path="/calendar"
            element={<CalendarPage />}
          />

          {/* Account */}

          <Route
            path="/settings"
            element={<Settings />}
          />

          <Route
            path="/profile"
            element={<Profile />}
          />

        </Route>

        {/* ==================================
            UNKNOWN ROUTES
        ================================== */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

      {/* ==================================
          GLOBAL COMPONENTS
      ================================== */}

      <ToastContainer />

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
