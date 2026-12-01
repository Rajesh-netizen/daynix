
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Loader2 } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import { supabase } from '../lib/supabaseClient'

export default function FriendRequestBadge() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)

  const loadCount = useCallback(async () => {
    if (!user) {
      setCount(0)
      setLoading(false)
      return
    }

    const { data, error } = await supabase.rpc(
      'daynix_incoming_friend_requests'
    )

    if (error) {
      console.error('Could not load friend request count:', error)
    } else {
      setCount(data?.length || 0)
    }

    setLoading(false)
  }, [user])

  useEffect(() => {
    loadCount()

    // Refresh the count periodically while the dashboard is open.
    const interval = window.setInterval(loadCount, 30000)

    // Refresh immediately when the user returns to the tab.
    const handleFocus = () => loadCount()
    window.addEventListener('focus', handleFocus)

    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', handleFocus)
    }
  }, [loadCount])

  return (
    <button
      type="button"
      onClick={() => navigate('/friend-requests')}
      aria-label={`Friend requests${count > 0 ? `, ${count} pending` : ''}`}
      className="relative w-10 h-10 shrink-0 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-all active:scale-95"
    >
      {loading ? (
        <Loader2 size={18} className="animate-spin" />
      ) : (
        <Bell size={18} />
      )}

      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-[#ff5c7c] text-white text-[10px] font-bold border-2 border-[#0a0104]">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  )
}
