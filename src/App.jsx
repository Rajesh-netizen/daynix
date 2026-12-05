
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
import PublicPlayerProfile from './pages/PublicPlayerProfile'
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
// DAYNIX COSMIC PARTICLE BACKGROUND
// ==========================================

function CosmicParticleBackground() {
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    const canvas = document.getElementById('daynix-cosmic-canvas')

    if (!canvas) return

    const ctx = canvas.getContext('2d', {
      alpha: true,
      desynchronized: true
    })

    if (!ctx) return

    let width = 0
    let height = 0
    let dpr = 1
    let particles = []
    let animationFrame = null
    let lastFrameTime = 0
    let isVisible = !document.hidden

    const mobileQuery = window.matchMedia('(max-width: 640px)')

    const colors = [
      '245, 184, 65',  // Bright gold
      '217, 138, 28',  // Amber
      '230, 230, 230', // Soft white
      '200, 75, 40'    // Ember
    ]

    // --------------------------------------
    // CREATE PARTICLES
    // --------------------------------------

    const createParticles = () => {
      const isMobile = mobileQuery.matches

      // Slightly increased particle count.
      const maxParticles = isMobile ? 42 : 100

      const calculatedCount = Math.floor(
        (width * height) / (isMobile ? 22000 : 15000)
      )

      const count = Math.min(
        maxParticles,
        Math.max(isMobile ? 20 : 38, calculatedCount)
      )

      particles = Array.from({ length: count }, () => {
        const colorIndex = Math.random()

        let color

        if (colorIndex > 0.96) {
          color = colors[3]
        } else if (colorIndex > 0.65) {
          color = colors[0]
        } else if (colorIndex > 0.35) {
          color = colors[1]
        } else {
          color = colors[2]
        }

        return {
          x: Math.random() * width,
          y: Math.random() * height,

          // Slightly larger particles.
          radius: Math.random() * 1.35 + 0.55,

          // Increased visibility.
          alpha: Math.random() * 0.45 + 0.35,

          phase: Math.random() * Math.PI * 2,

          speed: Math.random() * 0.00035 + 0.00012,

          drift: (Math.random() - 0.5) * 0.012,

          // Selected particles receive a soft halo.
          glow: Math.random() > 0.78,

          color
        }
      })
    }

    // --------------------------------------
    // RESIZE CANVAS
    // --------------------------------------

    const resizeCanvas = () => {
      width = window.innerWidth
      height = window.innerHeight

      // Limit GPU memory and rendering cost.
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)

      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      createParticles()

      drawParticles(0)
    }

    // --------------------------------------
    // DRAW PARTICLES
    // --------------------------------------

    const drawParticles = (time) => {
      ctx.clearRect(0, 0, width, height)

      particles.forEach((particle) => {
        const twinkle = shouldReduceMotion
          ? 1
          : 0.72 + Math.sin(
              time * particle.speed + particle.phase
            ) * 0.28

        const alpha = particle.alpha * twinkle

        // Soft glow behind selected particles.
        if (particle.glow) {
          ctx.beginPath()

          ctx.arc(
            particle.x,
            particle.y,
            particle.radius * 3.2,
            0,
            Math.PI * 2
          )

          ctx.fillStyle = `rgba(${particle.color}, ${alpha * 0.13})`

          ctx.fill()
        }

        // Main particle.
        ctx.beginPath()

        ctx.arc(
          particle.x,
          particle.y,
          particle.radius,
          0,
          Math.PI * 2
        )

        ctx.fillStyle = `rgba(${particle.color}, ${alpha})`

        ctx.fill()
      })
    }

    // --------------------------------------
    // ANIMATION LOOP
    // --------------------------------------

    const animate = (time) => {
      if (!isVisible || shouldReduceMotion) return

      animationFrame = requestAnimationFrame(animate)

      // Limit drawing to approximately 30 FPS.
      if (time - lastFrameTime < 33) return

      lastFrameTime = time

      particles.forEach((particle) => {
        particle.y -= particle.speed * 1000

        particle.x += particle.drift

        // Wrap particles around the screen.
        if (particle.y < -5) {
          particle.y = height + 5
          particle.x = Math.random() * width
        }

        if (particle.x < -5) {
          particle.x = width + 5
        }

        if (particle.x > width + 5) {
          particle.x = -5
        }
      })

      drawParticles(time)
    }

    // --------------------------------------
    // START / STOP ANIMATION
    // --------------------------------------

    const startAnimation = () => {
      if (
        !isVisible ||
        shouldReduceMotion ||
        animationFrame !== null
      ) {
        return
      }

      lastFrameTime = 0
      animationFrame = requestAnimationFrame(animate)
    }

    const stopAnimation = () => {
      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame)
        animationFrame = null
      }
    }

    const handleVisibilityChange = () => {
      isVisible = !document.hidden

      if (isVisible) {
        if (shouldReduceMotion) {
          drawParticles(0)
        } else {
          startAnimation()
        }
      } else {
        stopAnimation()
      }
    }

    const handleResize = () => {
      resizeCanvas()

      if (shouldReduceMotion) {
        drawParticles(0)
      }
    }

    // --------------------------------------
    // INITIALISE
    // --------------------------------------

    resizeCanvas()

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange
    )

    window.addEventListener('resize', handleResize)

    mobileQuery.addEventListener?.('change', handleResize)

    if (!shouldReduceMotion) {
      startAnimation()
    }

    // --------------------------------------
    // CLEANUP
    // --------------------------------------

    return () => {
      stopAnimation()

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange
      )

      window.removeEventListener('resize', handleResize)

      mobileQuery.removeEventListener?.('change', handleResize)

      ctx.clearRect(0, 0, width, height)
    }
  }, [shouldReduceMotion])

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{
        zIndex: 0,
        background: `
          radial-gradient(
            ellipse at 50% 45%,
            #111113 0%,
            #0a0a0c 48%,
            #050505 100%
          )
        `
      }}
    >
      <canvas
        id="daynix-cosmic-canvas"
        className="absolute inset-0 h-full w-full"
        style={{
          pointerEvents: 'none'
        }}
      />
    </div>
  )
}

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
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={location.pathname}
          className="relative w-full min-w-0"
          style={{ gridArea: '1 / 1' }}
          initial={{
            opacity: shouldReduceMotion ? 1 : 0,
            y: shouldReduceMotion ? 0 : 3
          }}
          animate={{ opacity: 1, y: 0 }}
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

  const closeInviteModal = useCallback(() => {
    setIsInviteModalOpen(false)
  }, [])

  if (showSplash) {
    return (
      <SplashScreen onComplete={() => setShowSplash(false)} />
    )
  }

  return (
    <div className="relative isolate min-h-screen w-full">
      {/* GLOBAL COSMIC BACKGROUND */}
      <CosmicParticleBackground />

      {/* APPLICATION CONTENT */}
      <div
        className="relative min-h-screen w-full"
        style={{ zIndex: 1 }}
      >
        <Routes>
          {/* PUBLIC ROUTES */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
          </Route>

          {/* PROTECTED ROUTES */}
          <Route element={<ProtectedLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/find-friends" element={<FindFriends />} />

            <Route path="/friend-requests" element={<FriendRequests />} />

            <Route path="/tracks" element={<MyTracks />} />

            <Route path="/tracker/:id" element={<TrackerPage />} />

            <Route path="/library" element={<Library />} />

            <Route path="/library/:id" element={<LibraryDetail />} />

            <Route path="/calendar" element={<CalendarPage />} />

            <Route path="/settings" element={<Settings />} />

            <Route path="/profile" element={<Profile />} />

            <Route path="/user/:id" element={<PublicPlayerProfile />} />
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
      </div>
    </div>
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
