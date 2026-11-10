import { useState, useEffect } from 'react'
import { useTrackers } from '../hooks/useTrackers'
import { LiveDateCard } from '../components/dashboard/LiveDateCard'
import { AnalyticsSection } from '../components/dashboard/AnalyticsSection'
import { Skeleton } from '../components/ui/Skeleton'
import useAuth from '../hooks/useAuth'
import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from '../components/ui/Toast'

export default function Dashboard() {
  const { trackers, loading } = useTrackers()
  const { signOut } = useAuth()
  const navigate = useNavigate()

  // Listen for the floating nav "+" button event (handled globally in App.jsx)
  useEffect(() => {
    const handleOpenModal = () => {
      // The actual modal logic is triggered via CustomEvent in App.jsx
    }
    window.addEventListener('open-create-tracker', handleOpenModal)
    return () => window.removeEventListener('open-create-tracker', handleOpenModal)
  }, [])

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/login')
      toast('Signed out successfully.')
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8 pb-32 relative">
      
      {/* Absolute positioned Sign Out button in top right */}
      <div className="absolute top-6 right-4 md:top-8 md:right-8 z-50">
        <button 
          onClick={handleSignOut}
          className="flex items-center gap-2 text-sm font-medium text-white/50 hover:text-red-400 transition-colors bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl border border-white/10"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>

      {/* 1. HEADER: Greeting & Dynamic Island */}
      <div className="space-y-6">
        <LiveDateCard />
      </div>

      {/* 2. ANALYTICS: Stats & Charts */}
      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
          <Skeleton className="h-[350px] w-full" />
        </div>
      ) : (
        <AnalyticsSection trackers={trackers} loading={loading} />
      )}

    </div>
  )
}