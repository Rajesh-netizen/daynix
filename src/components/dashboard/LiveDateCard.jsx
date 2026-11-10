import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { MapPin } from 'lucide-react'
import { useRealtimeClock } from '../../hooks/useRealtimeClock'
import { formatTime } from '../../lib/dateUtils'
import { supabase } from '../../lib/supabaseClient'
import useAuth from '../../hooks/useAuth'

export function LiveDateCard() {
  const now = useRealtimeClock()
  const { user } = useAuth()
  const [isExpanded, setIsExpanded] = useState(false)
  const islandRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()
  
  const [location, setLocation] = useState('')
  const [userName, setUserName] = useState('')

  // --- SAFE LOCATION FETCH (No External APIs) ---
  useEffect(() => {
    try {
      // Get the browser's local timezone
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
      // Format "Asia/Kolkata" into "Kolkata, Asia"
      if (tz && tz.includes('/')) {
        const parts = tz.split('/')
        const city = parts[1].replace(/_/g, ' ')
        const region = parts[0]
        setLocation(`${city}, ${region}`)
      } else {
        setLocation(tz || 'Local Time')
      }
    } catch (e) {
      setLocation('Local Time')
    }
  }, [])

  // Fetch User's Name
  useEffect(() => {
    if (!user) return
    const fetchProfile = async () => {
      const { data } = await supabase.from('profiles').select('username').eq('id', user.id).single()
      if (data?.username) {
        setUserName(data.username.charAt(0).toUpperCase() + data.username.slice(1))
      }
    }
    fetchProfile()
  }, [user])

  // Handle Click Outside & Escape Key
  useEffect(() => {
    const handleKeyDown = (e) => { if (e.key === 'Escape') setIsExpanded(false) }
    const handleClickOutside = (e) => {
      if (islandRef.current && !islandRef.current.contains(e.target)) setIsExpanded(false)
    }
    if (isExpanded) {
      document.addEventListener('keydown', handleKeyDown)
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isExpanded])

  // HOVER LOGIC (Desktop only)
  const hoverTimeoutRef = useRef(null)
  const handleMouseEnter = () => {
    if (window.matchMedia('(hover: hover)').matches) {
      hoverTimeoutRef.current = setTimeout(() => setIsExpanded(true), 150)
    }
  }
  const handleMouseLeave = () => {
    if (window.matchMedia('(hover: hover)').matches) {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
      setIsExpanded(false)
    }
  }
  const handleTap = () => {
    if (!window.matchMedia('(hover: hover)').matches) setIsExpanded(!isExpanded)
  }

  useEffect(() => {
    return () => { if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current) }
  }, [])

  const springConfig = { type: 'spring', stiffness: 350, damping: 28, mass: 0.8 }
  const transition = shouldReduceMotion ? { duration: 0 } : springConfig

  const dayName = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(now)
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(now)
  const dateNum = now.getDate()
  const yearNum = now.getFullYear()

  const hour = now.getHours()
  let greeting = 'Good Evening'
  if (hour < 12) greeting = 'Good Morning'
  else if (hour < 17) greeting = 'Good Afternoon'
  else if (hour < 21) greeting = 'Good Evening'
  else greeting = 'Good Night'

  const glowAnimation = shouldReduceMotion ? {} : {
    textShadow: [
      "0 0 15px rgba(255, 92, 124, 0.2), 0 0 30px rgba(255, 92, 124, 0.0)",
      "0 0 20px rgba(255, 92, 124, 0.4), 0 0 40px rgba(255, 92, 124, 0.1)",
      "0 0 15px rgba(255, 92, 124, 0.2), 0 0 30px rgba(255, 92, 124, 0.0)"
    ]
  }

  return (
    <div className="w-full flex flex-col md:flex-row items-center justify-between py-8 relative z-50 gap-8 md:gap-0">
      
      {/* LEFT SIDE: Greeting */}
      <div className="flex flex-col items-center md:items-start text-center md:text-left flex-1 w-full">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="relative">
          <div className="absolute -inset-4 bg-[#ff5c7c]/5 blur-2xl rounded-full pointer-events-none" />
          <p className="text-sm md:text-base font-light text-white/50 tracking-wide mb-1">{greeting}</p>
          <motion.h2 animate={glowAnimation} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }} className="text-2xl md:text-3xl font-display font-bold text-white tracking-wider">
            {userName ? `Welcome back, ${userName}` : 'Welcome back'}
          </motion.h2>
        </motion.div>
      </div>

      {/* CENTER: Dynamic Island */}
      <div className="flex-1 flex justify-center w-full order-first md:order-none">
        <motion.div 
          layout
          transition={transition}
          className={`
            flex items-center justify-center relative overflow-hidden
            bg-white/5 backdrop-blur-xl border border-white/10
            shadow-[0_8px_30px_rgba(0,0,0,0.4)] rounded-[32px] py-4
            ${isExpanded ? 'px-8 max-w-3xl' : 'px-8 max-w-2xl'}
          `}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-[#ff5c7c]/10 rounded-full blur-3xl pointer-events-none" />

          <motion.div
            ref={islandRef}
            layout
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={handleTap}
            transition={transition}
            className={`
              cursor-pointer overflow-hidden flex flex-col items-center justify-center 
              bg-[#000000] border border-white/10 shadow-[0_10px_30px_-10px_rgba(0,0,0,1)]
              ${isExpanded ? 'rounded-[28px] w-[280px] px-5 py-4' : 'rounded-full w-[130px] h-[44px] px-4'}
            `}
          >
            <motion.div layout="position" className={`flex items-center gap-2.5 w-full ${isExpanded ? 'justify-center pb-2 mb-2 border-b border-white/10' : 'justify-center'}`}>
              <div className="flex items-center gap-2.5">
                <div className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff5c7c] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff5c7c]"></span>
                </div>
                <div className="text-[16px] font-mono font-semibold text-white tracking-widest leading-none">
                  {formatTime(now)}
                </div>
              </div>
            </motion.div>

            <AnimatePresence>
              {isExpanded && (
                <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.2, delay: 0.05 }} className="w-full flex flex-col gap-2">
                  <div className="text-[13px] text-white/80 text-center">
                    <span className="text-[#ff5c7c] font-semibold">{dayName}</span>, {monthName} {dateNum}, {yearNum}
                  </div>
                  <div className="flex items-center justify-center text-[12px] text-white/50">
                    <MapPin className="w-3.5 h-3.5 mr-1.5 text-white/30" />
                    {location}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>

      <div className="hidden md:block flex-1 w-full" />
    </div>
  )
}