import { useState } from 'react'
import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import useAuth from './hooks/useAuth'

// Pages
import LandingPage from './pages/LandingPage'
import Login from './pages/Login'
import Register from './pages/Register'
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
import { SplashScreen } from './components/layout/SplashScreen' // <-- NEW IMPORT

// Layouts
function ProtectedLayout() {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Skeleton className="h-8 w-64" /></div>
  if (!user) return <Navigate to="/login" replace />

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
  // State to track if the splash screen is finished
  const [showSplash, setShowSplash] = useState(true)

  return (
    <AuthProvider>
      {/* If showSplash is true, render ONLY the SplashScreen */}
      {showSplash ? (
        <SplashScreen onComplete={() => setShowSplash(false)} />
      ) : (
        <>
          <Routes>
            {/* Public Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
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
        </>
      )}
    </AuthProvider>
  )
}