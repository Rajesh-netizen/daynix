import { useState, useEffect } from 'react'
// 1. Make sure useSearchParams is imported
import { Routes, Route, Navigate, Outlet, useSearchParams } from 'react-router-dom'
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

// Layouts
function ProtectedLayout() {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Skeleton className="h-8 w-64" /></div>
  if (!user) return <Navigate to="/?auth=login" replace /> // Redirect to Landing Page with Login Modal open

  const triggerNewTracker = () => {
    window.dispatchEvent(new CustomEvent('open-create-tracker'))
  }

  return (
    <div className="flex min-h-screen relative pb-32">
      <main className="flex-1 relative">
        <Outlet />
      </main>
      <FloatingNav onPlusClick={triggerNewTracker} />
    </div>
  )
}

function PublicLayout() {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Skeleton className="h-8 w-64" /></div>
  if (user) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  
  // Check for the welcome flag from the URL
  const [searchParams] = useSearchParams();
  const isNewUser = searchParams.get('welcome') === 'true';

  useEffect(() => {
    const handleOpenInvite = () => setIsInviteModalOpen(true)
    window.addEventListener('open-invite-modal', handleOpenInvite)
    return () => window.removeEventListener('open-invite-modal', handleOpenInvite)
  }, [])

  return (
    <AuthProvider>
      {/* If showSplash is true, render ONLY the SplashScreen */}
      {showSplash ? (
        <SplashScreen onComplete={() => setShowSplash(false)} />
      ) : (
        <>
          <Routes>
            {/* Public Routes (Only Landing Page now) */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
            </Route>

            {/* Protected Routes */}
            <Route element={<ProtectedLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/tracks" element={<MyTracks />} />
              <Route path="/library" element={<Library />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/tracker/:id" element={<TrackerPage />} />
              <Route path="/settings" element={<Settings />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          <ToastContainer />
          
          {/* Global Overlays */}
          <Tutorial forceStart={isNewUser} />
          
          <InviteModal 
            open={isInviteModalOpen} 
            onClose={() => setIsInviteModalOpen(false)} 
          />
        </>
      )}
    </AuthProvider>
  )
}