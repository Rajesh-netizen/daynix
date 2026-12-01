
import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { supabase } from '../lib/supabaseClient'
import {
  Layers,
  Activity,
  CheckCircle2,
  Flame,
  LogOut,
  MapPin,
  Plus,
  Users,
  Menu,
  X
} from 'lucide-react'
import { Skeleton } from '../components/ui/Skeleton'
import AdvancedAnalytics from '../components/analytics/AdvancedAnalytics'
import { getNonRepeatingQuote } from '../lib/quotes'
import FriendRequestBadge from '../components/FriendRequestBadge'

export default function Dashboard() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const username =
    user?.user_metadata?.username ||
    user?.email?.split('@')[0] ||
    'User'

  // ==========================================
  // UI STATES
  // ==========================================

  const [timeRange, setTimeRange] = useState('7')
  const [isExpanded, setIsExpanded] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [locationString, setLocationString] = useState('Fetching location...')

  const islandRef = useRef(null)
  const menuRef = useRef(null)
  const hoverTimeoutRef = useRef(null)

  // ==========================================
  // DATA STATES
  // ==========================================

  const [loading, setLoading] = useState(true)

  const [stats, setStats] = useState({
    totalTrackers: 0,
    activeTrackers: 0,
    completedToday: 0,
    allTimeCompletions: 0,
  })

  const [chartData, setChartData] = useState({
    line: Array(7).fill(0),
    bar: Array(7).fill(0),
    labels: []
  })

  // ==========================================
  // QUOTE STATE
  // ==========================================

  const [dailyQuote, setDailyQuote] = useState(null)

  // ==========================================
  // 1. LIVE CLOCK
  // ==========================================

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // ==========================================
  // 2. DAILY QUOTE
  // ==========================================

  useEffect(() => {
    async function loadQuote() {
      if (!user) return

      const todayStr = new Date().toISOString().split('T')[0]
      const lastQuoteDate = user.user_metadata?.last_quote_date
      const seenIds = user.user_metadata?.seen_quote_ids || []
      const categories = user.user_metadata?.categories || ['workout']
      const language = user.user_metadata?.quote_language || 'english'

      if (
        lastQuoteDate === todayStr &&
        user.user_metadata?.current_quote
      ) {
        setDailyQuote(user.user_metadata.current_quote)
        return
      }

      const { quoteData, newSeenIds } = getNonRepeatingQuote(
        categories,
        language,
        seenIds
      )

      setDailyQuote(quoteData)

      try {
        await supabase.auth.updateUser({
          data: {
            current_quote: quoteData,
            last_quote_date: todayStr,
            seen_quote_ids: newSeenIds
          }
        })
      } catch (err) {
        console.error('Failed to save daily quote:', err)
      }
    }

    loadQuote()
  }, [user])

  // ==========================================
  // 3. FETCH ANALYTICS
  // ==========================================

  const fetchAnalytics = useCallback(async () => {
    if (!user) return

    try {
      const { data: trackers, error: trackersError } = await supabase
        .from('trackers')
        .select('*')
        .eq('user_id', user.id)

      if (trackersError) throw trackersError

      const trackerIds = trackers.map(t => t.id)
      let completions = []

      if (trackerIds.length > 0) {
        const { data: compData, error: compError } = await supabase
          .from('completions')
          .select('*')
          .in('tracker_id', trackerIds)

        if (compError) throw compError

        completions = compData
      }

      const today = new Date()
      const todayString = today.toLocaleDateString('en-US')

      const activeCount = trackers.filter(t => !t.archived_at).length

      const todayCount = completions.filter(c => {
        const dateValue =
          c.completion_date ||
          c.date ||
          c.completed_at ||
          c.created_at

        if (!dateValue) return false

        return (
          new Date(dateValue).toLocaleDateString('en-US') ===
          todayString
        )
      }).length

      const allTimeCount = completions.length

      setStats({
        totalTrackers: trackers.length,
        activeTrackers: activeCount,
        completedToday: todayCount,
        allTimeCompletions: allTimeCount,
      })

      // Last 7 days
      const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date()
        d.setDate(d.getDate() - (6 - i))
        return d.toLocaleDateString('en-US')
      })

      const dailyCounts = last7Days.map(dateString => {
        return completions.filter(c => {
          const dateValue =
            c.completion_date ||
            c.date ||
            c.completed_at ||
            c.created_at

          if (!dateValue) return false

          return (
            new Date(dateValue).toLocaleDateString('en-US') ===
            dateString
          )
        }).length
      })

      let runningTotal = 0

      const cumulativeCounts = dailyCounts.map(count => {
        runningTotal += count
        return runningTotal
      })

      setChartData({
        line: cumulativeCounts,
        bar: dailyCounts,
        labels: last7Days.map(d =>
          new Date(d).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
          })
        )
      })

    } catch (err) {
      console.error('Error fetching analytics:', err)
    } finally {
      setLoading(false)
    }
  }, [user])

  // ==========================================
  // 4. INITIAL FETCH + WINDOW FOCUS
  // ==========================================

  useEffect(() => {
    fetchAnalytics()

    window.addEventListener('focus', fetchAnalytics)

    return () => {
      window.removeEventListener('focus', fetchAnalytics)
    }
  }, [fetchAnalytics])

  // ==========================================
  // 5. SUPABASE LIVE SUBSCRIPTION
  // ==========================================

  useEffect(() => {
    if (!user) return

    const channel = supabase
      .channel('dashboard_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'trackers'
        },
        fetchAnalytics
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'completions'
        },
        fetchAnalytics
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user, fetchAnalytics])

  // ==========================================
  // 6. CLOSE DYNAMIC ISLAND ON OUTSIDE CLICK
  // ==========================================

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        islandRef.current &&
        !islandRef.current.contains(event.target)
      ) {
        setIsExpanded(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [])

  // ==========================================
  // 7. ACCOUNT MENU INTERACTIONS
  // ==========================================

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setIsMenuOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  // ==========================================
  // 8. SIGN OUT
  // ==========================================

  const handleSignOut = async () => {
    setIsMenuOpen(false)

    try {
      await signOut()
    } catch (error) {
      console.error('Sign out failed:', error)
    }
  }

  // ==========================================
  // 9. FETCH REAL LOCATION
  // ==========================================

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords

            const res = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
            )

            const data = await res.json()

            const city =
              data.city ||
              data.locality ||
              data.principalSubdivision

            const region =
              data.principalSubdivision ||
              data.countryName

            setLocationString(`${city}, ${region}`)
          } catch (error) {
            setLocationString('Location unavailable')
          }
        },
        () => setLocationString('Location blocked')
      )
    } else {
      setLocationString('Geolocation unsupported')
    }
  }, [])

  // ==========================================
  // 10. DYNAMIC ISLAND HOVER
  // ==========================================

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current)
    }

    setIsExpanded(true)
  }

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setIsExpanded(false)
    }, 150)
  }

  // ==========================================
  // 11. DATE AND TIME
  // ==========================================

  const timeString = currentTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  })

  const dateString = currentTime.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })

  const [weekday, ...restOfDate] = dateString.split(',')

  // ==========================================
  // 12. CHART DATA
  // ==========================================

  const maxLineVal = Math.max(...chartData.line, 1)

  const linePath = useMemo(() => {
    if (!chartData.line || chartData.line.length === 0) {
      return 'M 0,100 L 100,100'
    }

    const stepX = 100 / (chartData.line.length - 1)

    return chartData.line.map((val, i) => {
      const x = i * stepX
      const y = 100 - (val / maxLineVal) * 80

      return `${i === 0 ? 'M' : 'L'} ${x},${y}`
    }).join(' ')
  }, [chartData.line, maxLineVal])

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="w-full min-w-0 min-h-screen pb-32 relative overflow-x-hidden">

      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#ff5c7c]/10 rounded-full blur-[100px] pointer-events-none" />

      {/* MAIN RESPONSIVE CONTAINER */}

      <div className="w-full min-w-0 max-w-xl lg:max-w-7xl mx-auto px-3 sm:px-4 md:px-8 pt-6 relative z-10 flex flex-col items-stretch">

        {/* ======================================
            DASHBOARD TOP ACTIONS
        ====================================== */}

        <div className="w-full min-w-0 flex justify-end items-center gap-2 mb-2 h-10 relative z-40">

          {/* FRIEND REQUEST NOTIFICATION */}

          <FriendRequestBadge />

          {/* FIND FRIENDS */}

          <button
            type="button"
            onClick={() => navigate('/find-friends')}
            className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-[#ff5c7c] hover:bg-[#ff7795] text-white text-sm font-semibold shadow-[0_0_18px_rgba(255,92,124,0.18)] transition-all active:scale-95"
          >
            <Users size={17} />
            <span>Find Friends</span>
          </button>

          {/* HAMBURGER ACCOUNT MENU */}

          <div className="relative" ref={menuRef}>

            <button
              type="button"
              onClick={() => setIsMenuOpen(prev => !prev)}
              aria-label="Open account menu"
              aria-expanded={isMenuOpen}
              aria-haspopup="menu"
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-all active:scale-95"
            >
              {isMenuOpen ? (
                <X size={19} />
              ) : (
                <Menu size={20} />
              )}
            </button>

            {/* DROPDOWN MENU */}

            <div
              className={`
                absolute right-0 top-full mt-3 w-52
                rounded-2xl overflow-hidden
                bg-[#10070e]/95 backdrop-blur-2xl
                border border-white/10
                shadow-[0_15px_45px_rgba(0,0,0,0.55)]
                transition-all duration-200 origin-top-right
                ${
                  isMenuOpen
                    ? 'opacity-100 scale-100 translate-y-0 visible'
                    : 'opacity-0 scale-95 -translate-y-2 invisible pointer-events-none'
                }
              `}
              role="menu"
            >

              <div className="px-4 py-3 border-b border-white/5">
                <p className="text-xs text-white/40">
                  Account
                </p>

                <p className="text-sm font-semibold text-white truncate mt-1">
                  {username}
                </p>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                role="menuitem"
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/70 hover:text-[#ff8ca5] hover:bg-[#ff5c7c]/10 transition-colors"
              >
                <LogOut size={17} />
                <span>Sign Out</span>
              </button>

            </div>
          </div>
        </div>

        {/* ======================================
            DYNAMIC ISLAND
        ====================================== */}

        <div className="w-full min-w-0 flex justify-center mb-8 relative h-[220px]">

          <div
            className={`
              absolute top-0 left-1/2 -translate-x-1/2
              max-w-[calc(100vw-2rem)]
              bg-gradient-to-b from-white/[0.05] to-white/[0.01]
              border border-white/[0.05]
              shadow-[0_0_40px_rgba(0,0,0,0.2)]
              rounded-[2.5rem]
              transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]
              pointer-events-none
              ${
                isExpanded
                  ? 'w-[330px] h-[190px] mt-2 opacity-100'
                  : 'w-[220px] h-[80px] mt-[35px] opacity-100'
              }
            `}
          />

          <div
            ref={islandRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={() => setIsExpanded(!isExpanded)}
            className={`
              absolute top-0 left-1/2 -translate-x-1/2 z-10
              max-w-[calc(100vw-2rem)]
              bg-[#050102]/95 backdrop-blur-3xl
              border border-white/10
              flex flex-col items-center justify-start
              overflow-hidden cursor-pointer
              transition-all duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]
              shadow-[0_20px_50px_rgba(0,0,0,0.5)]
              ${
                isExpanded
                  ? 'w-[260px] rounded-[1.5rem] py-5 px-5 shadow-[0_20px_40px_rgba(0,0,0,0.8)] mt-7'
                  : 'w-[190px] h-[50px] rounded-[1.5rem] py-0 px-4 mt-[50px]'
              }
            `}
          >

            <div
              className={`flex items-center justify-center gap-2.5 transition-all duration-300 w-full min-w-0 ${
                isExpanded ? 'mb-4 h-6' : 'h-full'
              }`}
            >
              <div className="w-2.5 h-2.5 rounded-full bg-[#ff4b72] shadow-[0_0_8px_#ff4b72] shrink-0" />

              <span className="font-mono text-lg font-semibold tracking-wider text-white whitespace-nowrap">
                {timeString}
              </span>
            </div>

            <div
              className={`flex flex-col items-center justify-center w-full min-w-0 transition-all duration-500 overflow-hidden ${
                isExpanded
                  ? 'max-h-[150px] opacity-100 delay-100'
                  : 'max-h-0 opacity-0'
              }`}
            >
              <div className="w-full h-px bg-white/10 mb-4" />

              <p className="text-white text-base font-medium mb-3 text-center break-words">
                <span className="text-[#ff4b72]">
                  {weekday}
                </span>
                ,{restOfDate}
              </p>

              <div className="flex items-center gap-1.5 text-white/50 text-sm min-w-0 max-w-full">
                <MapPin size={14} className="shrink-0" />
                <span className="truncate">
                  {locationString}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================
            GREETING AND DAILY QUOTE
        ====================================== */}

        <div
          className="text-center mb-10 w-full min-w-0"
          data-tour="dashboard-header"
        >

          <p className="text-white/50 text-sm mb-1">
            Good Evening
          </p>

          <h1 className="text-3xl md:text-5xl font-display font-bold text-white tracking-tight mb-6 break-words">
            Welcome back, {username}
          </h1>

          {dailyQuote && (
            <div className="flex flex-col items-center w-full min-w-0 max-w-2xl mx-auto px-3 sm:px-6 py-4 bg-white/5 border border-white/10 rounded-2xl relative overflow-hidden backdrop-blur-md">

              <div className="absolute top-0 left-0 w-1 h-full bg-[#ff4b72]" />

              <p className="w-full min-w-0 text-base sm:text-lg md:text-xl font-medium text-white/90 italic text-center relative z-10 break-words [overflow-wrap:anywhere]">
                "{dailyQuote.text}"
              </p>

              <p className="text-sm text-[#ff4b72] mt-2 font-semibold break-words max-w-full">
                — {dailyQuote.author}
              </p>
            </div>
          )}
        </div>

        {/* ======================================
            LIVE STATS CARDS
        ====================================== */}

        {loading ? (

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-10 w-full min-w-0">
            <Skeleton className="h-32 w-full min-w-0" />
            <Skeleton className="h-32 w-full min-w-0" />
            <Skeleton className="h-32 w-full min-w-0" />
            <Skeleton className="h-32 w-full min-w-0" />
          </div>

        ) : (

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-10 w-full min-w-0">

            {/* TOTAL TRACKERS */}

            <div className="card min-w-0 p-3 sm:p-5 lg:p-6 flex flex-col justify-between relative overflow-hidden group">

              <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 blur-2xl rounded-full pointer-events-none" />

              <div className="flex items-center gap-2 sm:gap-3 mb-4 min-w-0 relative">
                <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <Layers size={18} className="text-white/60" />
                </div>

                <span className="text-[10px] sm:text-[11px] lg:text-xs uppercase tracking-wider font-semibold text-white/40 min-w-0">
                  Total<br />Trackers
                </span>
              </div>

              <span className="text-3xl sm:text-4xl font-bold text-white relative">
                {stats.totalTrackers}
              </span>
            </div>

            {/* ACTIVE TRACKERS */}

            <div className="card min-w-0 p-3 sm:p-5 lg:p-6 flex flex-col justify-between relative overflow-hidden group">

              <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 blur-2xl rounded-full pointer-events-none" />

              <div className="flex items-center gap-2 sm:gap-3 mb-4 min-w-0 relative">
                <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <Activity size={18} className="text-white/60" />
                </div>

                <span className="text-[10px] sm:text-[11px] lg:text-xs uppercase tracking-wider font-semibold text-white/40 min-w-0">
                  Active<br />Trackers
                </span>
              </div>

              <span className="text-3xl sm:text-4xl font-bold text-white relative">
                {stats.activeTrackers}
              </span>
            </div>

            {/* COMPLETED TODAY */}

            <div className="card min-w-0 p-3 sm:p-5 lg:p-6 flex flex-col justify-between relative overflow-hidden border-[#ff4b72]/30 shadow-[0_0_20px_rgba(255,75,114,0.05)]">

              <div className="absolute top-0 right-0 w-24 h-24 bg-[#ff4b72]/10 blur-2xl rounded-full pointer-events-none" />

              <div className="flex items-center gap-2 sm:gap-3 mb-4 min-w-0 relative">
                <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-[#ff4b72]/10 border border-[#ff4b72]/20 flex items-center justify-center">
                  <CheckCircle2 size={18} className="text-[#ff4b72]" />
                </div>

                <span className="text-[10px] sm:text-[11px] lg:text-xs uppercase tracking-wider font-semibold text-white/40 min-w-0">
                  Completed<br />Today
                </span>
              </div>

              <span className="text-3xl sm:text-4xl font-bold text-[#ff4b72] relative">
                {stats.completedToday}
              </span>
            </div>

            {/* ALL-TIME COMPLETIONS */}

            <div className="card min-w-0 p-3 sm:p-5 lg:p-6 flex flex-col justify-between relative overflow-hidden group">

              <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 blur-2xl rounded-full pointer-events-none" />

              <div className="flex items-center gap-2 sm:gap-3 mb-4 min-w-0 relative">
                <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <Flame size={18} className="text-white/60" />
                </div>

                <span className="text-[10px] sm:text-[11px] lg:text-xs uppercase tracking-wider font-semibold text-white/40 min-w-0">
                  All-Time<br />Completions
                </span>
              </div>

              <span className="text-3xl sm:text-4xl font-bold text-white relative">
                {stats.allTimeCompletions}
              </span>
            </div>
          </div>
        )}

        {/* ======================================
            ACTIVITY OVERVIEW
        ====================================== */}

        <div className="card p-4 sm:p-6 md:p-8 w-full min-w-0 max-w-full overflow-hidden">

          <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 min-w-0">

            <div className="min-w-0">
              <h2 className="text-xl md:text-2xl font-semibold text-white">
                Activity Overview
              </h2>

              <p className="text-white/40 text-sm mt-1 break-words">
                Your consistency over the last {timeRange} days.
              </p>
            </div>

            <div className="flex bg-black/20 p-1 rounded-xl w-fit max-w-full border border-white/5 shrink-0">

              <button
                onClick={() => setTimeRange('7')}
                className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${
                  timeRange === '7'
                    ? 'bg-white/10 text-white shadow-sm'
                    : 'text-white/40 hover:text-white/80'
                }`}
              >
                7 Days
              </button>

              <button
                onClick={() => setTimeRange('30')}
                className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${
                  timeRange === '30'
                    ? 'bg-white/10 text-white shadow-sm'
                    : 'text-white/40 hover:text-white/80'
                }`}
              >
                30 Days
              </button>
            </div>
          </div>

          {stats.totalTrackers === 0 ? (

            <div className="flex flex-col items-center justify-center py-12 text-center min-w-0">

              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                <Activity size={32} className="text-white/20" />
              </div>

              <h3 className="text-lg font-semibold text-white mb-2">
                No analytics yet
              </h3>

              <p className="text-white/50 mb-6 max-w-md px-2">
                You need to create a tracker and start checking off days to see your progress charts here.
              </p>

              <button
                onClick={() => navigate('/tracks')}
                className="flex items-center gap-2 px-6 py-3 bg-[#ff4b72] hover:bg-[#ff4b72]/90 text-white rounded-xl font-medium transition-all shadow-[0_0_20px_rgba(255,75,114,0.3)]"
              >
                <Plus size={20} />
                Create First Tracker
              </button>
            </div>

          ) : (

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 w-full min-w-0">

              {/* LINE CHART */}

              <div className="relative w-full min-w-0">

                <h3 className="text-[11px] uppercase tracking-wider font-semibold text-white/40 mb-4">
                  Total Progress Growth
                </h3>

                <div className="relative h-56 w-full min-w-0">

                  <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-white/30 pb-6">
                    <span>{maxLineVal}</span>
                    <span>{Math.round(maxLineVal * 0.75)}</span>
                    <span>{Math.round(maxLineVal * 0.5)}</span>
                    <span>{Math.round(maxLineVal * 0.25)}</span>
                    <span>0</span>
                  </div>

                  <div className="ml-6 h-full relative min-w-0">

                    <div className="absolute inset-0 flex flex-col justify-between pb-6">
                      {[1, 2, 3, 4, 5].map((_, i) => (
                        <div
                          key={i}
                          className="border-t border-white/5 w-full border-dashed"
                        />
                      ))}
                    </div>

                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-[calc(100%-1.5rem)] overflow-visible"
                    >
                      <defs>
                        <linearGradient
                          id="lineGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#ff4b72"
                            stopOpacity="0.3"
                          />
                          <stop
                            offset="100%"
                            stopColor="#ff4b72"
                            stopOpacity="0"
                          />
                        </linearGradient>
                      </defs>

                      <path
                        d={`M 0,100 L ${linePath.replace('M ', '')} L 100,100 Z`}
                        fill="url(#lineGrad)"
                      />

                      <path
                        d={linePath}
                        fill="none"
                        stroke="#ff4b72"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        style={{
                          filter: 'drop-shadow(0 4px 6px rgba(255,75,114,0.4))'
                        }}
                      />
                    </svg>

                    <div className="absolute bottom-0 left-0 w-full flex justify-between gap-1 text-[10px] sm:text-xs text-white/30 pt-2">
                      {chartData.labels?.slice(0, 4).map((l, i) => (
                        <span key={i}>{l}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* BAR CHART */}

              <div className="relative w-full min-w-0">

                <h3 className="text-[11px] uppercase tracking-wider font-semibold text-white/40 mb-4">
                  Daily Consistency
                </h3>

                <div className="relative h-56 w-full min-w-0">

                  <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-white/30 pb-6">
                    <span>8</span>
                    <span>6</span>
                    <span>4</span>
                    <span>2</span>
                    <span>0</span>
                  </div>

                  <div className="ml-6 h-full relative min-w-0">

                    <div className="absolute inset-0 flex flex-col justify-between pb-6">
                      {[1, 2, 3, 4, 5].map((_, i) => (
                        <div
                          key={i}
                          className="border-t border-white/5 w-full border-dashed"
                        />
                      ))}
                    </div>

                    <div className="absolute inset-0 flex items-end justify-between pb-6 px-2 min-w-0">

                      {chartData.bar?.map((val, i) => {
                        const heightPercent =
                          val > 0
                            ? Math.max((val / 8) * 100, 10)
                            : 0

                        return (
                          <div
                            key={i}
                            className="relative group w-8 max-w-[12%]"
                            style={{ height: `${heightPercent}%` }}
                          >
                            {val > 0 && (
                              <div className="w-full h-full bg-gradient-to-t from-[#ff4b72] to-[#ff8ca5] rounded-sm shadow-[0_0_15px_rgba(255,75,114,0.3)]">
                                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-sm" />
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>

                    <div className="absolute bottom-0 left-0 w-full flex justify-between gap-1 text-[10px] sm:text-xs text-white/30 pt-2">
                      {chartData.labels?.slice(0, 4).map((l, i) => (
                        <span key={i}>{l}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ======================================
            ADVANCED ANALYTICS
        ====================================== */}

        <div className="w-full min-w-0 max-w-full mt-8 overflow-x-clip">
          <AdvancedAnalytics timeRange={timeRange} />
        </div>

      </div>
    </div>
  )
}
