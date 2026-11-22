import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import { supabase } from '../lib/supabaseClient'
import { 
  Layers, Activity, CheckCircle2, Flame, LogOut, MapPin, Plus
} from 'lucide-react'
import { Skeleton } from '../components/ui/Skeleton'
import AdvancedAnalytics from '../components/analytics/AdvancedAnalytics'
import { getNonRepeatingQuote } from '../lib/quotes'

// --- CUSTOM HOOK FOR AUTO-DETECTING SCREEN SIZE ---
function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
  });

  useEffect(() => {
    const handleResize = () => setWindowSize({ width: window.innerWidth });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return windowSize;
}

export default function Dashboard() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const { width } = useWindowSize();
  const isMobile = width < 768;
  const isSmallMobile = width < 400;

  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || 'User'
  
  // --- UI States ---
  const [timeRange, setTimeRange] = useState('7')
  const [isExpanded, setIsExpanded] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [locationString, setLocationString] = useState('Fetching location...')
  const islandRef = useRef(null)
  const hoverTimeoutRef = useRef(null)

  // --- Data States ---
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

  const [dailyQuote, setDailyQuote] = useState(null)

  // 1. Live Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // 2. Fetch & Manage Daily Quote
  useEffect(() => {
    async function loadQuote() {
      if (!user) return
      const todayStr = new Date().toISOString().split('T')[0]
      const lastQuoteDate = user.user_metadata?.last_quote_date
      const seenIds = user.user_metadata?.seen_quote_ids || []
      const categories = user.user_metadata?.categories || ['workout']
      const language = user.user_metadata?.quote_language || 'english'

      if (lastQuoteDate === todayStr && user.user_metadata?.current_quote) {
        setDailyQuote(user.user_metadata.current_quote)
        return
      }

      const { quoteData, newSeenIds } = getNonRepeatingQuote(categories, language, seenIds)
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
        console.error("Failed to save daily quote:", err)
      }
    }
    loadQuote()
  }, [user])

  // 3. Analytics Logic
  const fetchAnalytics = useCallback(async () => {
    if (!user) return
    try {
      const { data: trackers } = await supabase.from('trackers').select('*').eq('user_id', user.id)
      if (!trackers) return
      const trackerIds = trackers.map(t => t.id)
      let completions = []
      if (trackerIds.length > 0) {
        const { data: compData } = await supabase.from('completions').select('*').in('tracker_id', trackerIds)
        completions = compData || []
      }
      const todayString = new Date().toLocaleDateString('en-US') 
      setStats({
        totalTrackers: trackers.length,
        activeTrackers: trackers.filter(t => !t.archived_at).length,
        completedToday: completions.filter(c => new Date(c.created_at).toLocaleDateString('en-US') === todayString).length,
        allTimeCompletions: completions.length,
      })
      const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (6 - i));
        return d.toLocaleDateString('en-US')
      })
      const dailyCounts = last7Days.map(ds => completions.filter(c => new Date(c.created_at).toLocaleDateString('en-US') === ds).length)
      let runningTotal = 0
      setChartData({
        line: dailyCounts.map(count => { runningTotal += count; return runningTotal }),
        bar: dailyCounts,
        labels: last7Days.map(d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))
      })
    } catch (err) { console.error(err) } finally { setLoading(false) }
  }, [user])

  useEffect(() => {
    fetchAnalytics();
    window.addEventListener('focus', fetchAnalytics)
    return () => window.removeEventListener('focus', fetchAnalytics)
  }, [fetchAnalytics])

  useEffect(() => {
    const handleClickOutside = (e) => { if (islandRef.current && !islandRef.current.contains(e.target)) setIsExpanded(false) }
    document.addEventListener("mousedown", handleClickOutside); return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}&localityLanguage=en`);
        const data = await res.json();
        setLocationString(`${data.city || data.locality}, ${data.principalSubdivision || ''}`);
      }, () => setLocationString("Location blocked"));
    }
  }, [])

  const timeString = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
  const [weekday, ...restOfDate] = currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).split(',')

  const maxLineVal = Math.max(...chartData.line, 1)
  const linePath = useMemo(() => {
    const stepX = 100 / (chartData.line.length - 1)
    return chartData.line.map((val, i) => `${i === 0 ? 'M' : 'L'} ${i * stepX},${100 - (val / maxLineVal) * 80}`).join(' ')
  }, [chartData.line, maxLineVal])

  return (
    <div className="min-h-screen pb-32 relative overflow-x-hidden bg-[#050102]">
      {/* Background Glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-[#ff5c7c]/10 rounded-full blur-[80px] md:blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 relative z-10">
        
        {/* Logout */}
        <div className="w-full flex justify-end mb-2">
          <button onClick={signOut} className="p-2 rounded-xl bg-white/5 border border-white/10 text-white/50 hover:text-white transition-all"><LogOut size={18} /></button>
        </div>

        {/* --- DYNAMIC ISLAND (RESPONSIVE) --- */}
        <div className="w-full flex justify-center mb-8 relative h-[160px] md:h-[200px]">
          <div className={`
              absolute top-0 left-1/2 -translate-x-1/2 bg-gradient-to-b from-white/[0.05] to-transparent border border-white/[0.05] rounded-[2.5rem] transition-all duration-500 pointer-events-none
              ${isExpanded ? 'w-[90vw] max-w-[330px] h-[180px] mt-2 opacity-100' : 'w-[160px] md:w-[220px] h-[60px] md:h-[80px] mt-[30px] md:mt-[40px] opacity-100'}
          `} />

          <div 
            ref={islandRef}
            onClick={() => setIsExpanded(!isExpanded)}
            className={`
              absolute top-0 left-1/2 -translate-x-1/2 z-10 bg-[#0c0406] backdrop-blur-3xl border border-white/10 flex flex-col items-center overflow-hidden cursor-pointer transition-all duration-500 shadow-2xl
              ${isExpanded ? 'w-[85vw] max-w-[280px] rounded-[1.5rem] py-5 px-5 mt-6' : 'w-[140px] md:w-[190px] h-[44px] md:h-[50px] rounded-[1.5rem] mt-[45px] md:mt-[55px] justify-center'}
            `}
          >
            <div className={`flex items-center justify-center gap-2 transition-all ${isExpanded ? 'mb-4' : ''}`}>
              <div className="w-2 h-2 rounded-full bg-[#ff4b72] animate-pulse shadow-[0_0_8px_#ff4b72]" />
              <span className={`font-mono font-bold tracking-tight text-white ${isSmallMobile ? 'text-sm' : 'text-base md:text-lg'}`}>{timeString}</span>
            </div>

            {isExpanded && (
              <div className="w-full animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="w-full h-px bg-white/10 mb-4" />
                <p className="text-white text-sm md:text-base font-medium mb-2 text-center truncate">
                  <span className="text-[#ff4b72]">{weekday}</span>, {restOfDate}
                </p>
                <div className="flex items-center justify-center gap-1.5 text-white/40 text-xs truncate">
                  <MapPin size={12} /> <span>{locationString}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* --- GREETING & QUOTE (RESPONSIVE) --- */}
        <div className="text-center mb-10">
          <p className="text-white/40 text-xs md:text-sm uppercase tracking-widest mb-2">Good Evening</p>
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold text-white tracking-tight mb-6 px-4">
            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">{username}</span>
          </h1>
          
          {dailyQuote && (
            <div className="inline-flex flex-col items-center w-full max-w-xl mx-auto px-5 md:px-8 py-5 bg-white/[0.03] border border-white/10 rounded-2xl relative backdrop-blur-sm">
              <div className="absolute top-0 left-0 w-1 h-full bg-[#ff4b72]" />
              <p className="text-sm md:text-lg font-medium text-white/80 italic leading-relaxed">"{dailyQuote.text}"</p>
              <p className="text-xs md:text-sm text-[#ff4b72] mt-3 font-bold">— {dailyQuote.author}</p>
            </div>
          )}
        </div>

        {/* --- STATS GRID --- */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-10">
          {[
            { label: 'Total Trackers', val: stats.totalTrackers, icon: Layers, color: 'text-white/60' },
            { label: 'Active Trackers', val: stats.activeTrackers, icon: Activity, color: 'text-white/60' },
            { label: 'Done Today', val: stats.completedToday, icon: CheckCircle2, color: 'text-[#ff4b72]', highlight: true },
            { label: 'All-Time', val: stats.allTimeCompletions, icon: Flame, color: 'text-white/60' }
          ].map((s, i) => (
            <div key={i} className={`card p-4 md:p-6 flex flex-col justify-between border-white/5 ${s.highlight ? 'border-[#ff4b72]/20 bg-[#ff4b72]/5' : ''}`}>
               <div className="flex items-center gap-2 md:gap-3 mb-4">
                 <div className="p-2 rounded-lg bg-white/5 border border-white/10"><s.icon size={16} className={s.color} /></div>
                 <span className="text-[10px] md:text-xs uppercase font-bold text-white/30 leading-tight">{s.label}</span>
               </div>
               <span className={`text-2xl md:text-4xl font-bold ${s.highlight ? 'text-[#ff4b72]' : 'text-white'}`}>{loading ? '...' : s.val}</span>
            </div>
          ))}
        </div>

        {/* --- CHARTS (RESPONSIVE LABELS) --- */}
        <div className="card p-5 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-xl font-bold text-white">Activity Overview</h2>
              <p className="text-white/40 text-xs md:text-sm">Monitoring your consistency trends.</p>
            </div>
            <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 w-fit">
              {['7', '30'].map(r => (
                <button key={r} onClick={() => setTimeRange(r)} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${timeRange === r ? 'bg-[#ff4b72] text-white' : 'text-white/30'}`}>{r} Days</button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Line Chart */}
            <div className="h-64 relative">
              <div className="absolute inset-0 flex flex-col justify-between text-[10px] text-white/20 pb-8">
                {[maxLineVal, 0].map(v => <span key={v}>{v}</span>)}
              </div>
              <div className="ml-8 h-full">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-[calc(100%-2rem)] overflow-visible">
                  <path d={`M 0,100 L ${linePath.replace('M ', '')} L 100,100 Z`} fill="url(#grad)" opacity="0.1" />
                  <defs><linearGradient id="grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff4b72"/><stop offset="100%" stopColor="transparent"/></linearGradient></defs>
                  <path d={linePath} fill="none" stroke="#ff4b72" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <div className="flex justify-between mt-4 text-[10px] text-white/30">
                  {chartData.labels.slice(0, isMobile ? 4 : 7).map((l, i) => <span key={i}>{l}</span>)}
                </div>
              </div>
            </div>

            {/* Bar Chart */}
            <div className="h-64 relative">
               <div className="ml-8 h-full flex items-end justify-between gap-2 pb-8">
                 {chartData.bar.map((v, i) => (
                   <div key={i} className="flex-1 bg-[#ff4b72]/20 rounded-t-sm relative group" style={{ height: `${(v / (Math.max(...chartData.bar, 1))) * 100}%` }}>
                      <div className="absolute inset-0 bg-[#ff4b72] opacity-40 group-hover:opacity-100 transition-opacity" />
                   </div>
                 ))}
               </div>
               <div className="ml-8 flex justify-between text-[10px] text-white/30">
                  {chartData.labels.slice(0, isMobile ? 4 : 7).map((l, i) => <span key={i}>{l}</span>)}
               </div>
            </div>
          </div>
        </div>

        <div className="w-full mt-6 md:mt-8">
          <AdvancedAnalytics timeRange={timeRange} />
        </div>
      </div>
    </div>
  )
}