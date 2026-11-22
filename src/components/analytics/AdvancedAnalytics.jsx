import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import useAuth from '../../hooks/useAuth'
import { 
  Activity, Flame, Target, TrendingUp, Calendar, ChevronRight, Info
} from 'lucide-react'
import { motion } from 'framer-motion'

const getHeatmapColor = (count) => {
  if (count === 0) return 'bg-white/5'
  if (count === 1) return 'bg-[#ff4b72]/30'
  if (count === 2) return 'bg-[#ff4b72]/60'
  return 'bg-[#ff4b72]'
}

// We receive the timeRange prop here (either '7' or '30')
export default function AdvancedAnalytics({ timeRange = '7' }) {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAdvancedAnalytics() {
      if (!user) return

      try {
        const { data: trackers, error: tError } = await supabase
          .from('trackers')
          .select('*')
          .eq('user_id', user.id)

        if (tError) throw tError

        const trackerIds = trackers.map(t => t.id)
        let completions = []
        
        if (trackerIds.length > 0) {
          const { data: compData, error: cError } = await supabase
            .from('completions')
            .select('*')
            .in('tracker_id', trackerIds)
            
          if (cError) throw cError
          completions = compData
        }

        const today = new Date()
        const daysToLookBack = parseInt(timeRange) // 7 or 30
        
        // Create an array of the last X days in YYYY-MM-DD format
        const dateRange = []
        for (let i = 0; i < daysToLookBack; i++) {
          const d = new Date()
          d.setDate(d.getDate() - i)
          dateRange.push(d.toISOString().split('T')[0])
        }

        // --- CALCULATE HABIT STRENGTH BASED ON SELECTED RANGE ---
        const habitStats = trackers.map(tracker => {
          const tComps = completions.filter(c => c.tracker_id === tracker.id)
          
          // Only count completions that fall inside the selected time range (7 or 30 days)
          const compsInRange = tComps.filter(c => dateRange.includes(c.completion_date))
          const totalCompsInRange = compsInRange.length
          
          // Habit Strength = (Days completed in range / Total days in range) * 100
          let strength = Math.round((totalCompsInRange / daysToLookBack) * 100)
          if (strength > 100) strength = 100

          // Calculate Streak
          let currentStreak = 0
          let longestStreak = 0
          let tempStreak = 0
          
          const sortedDates = tComps
            .map(c => c.completion_date)
            .filter(Boolean) 
            .sort()
          const uniqueDates = [...new Set(sortedDates)]

          uniqueDates.forEach((dateStr, index) => {
            if (index === 0) {
              tempStreak = 1
            } else {
              const prevDate = new Date(uniqueDates[index - 1])
              const currDate = new Date(dateStr)
              const diffDays = Math.ceil((currDate - prevDate) / (1000 * 60 * 60 * 24))
              
              if (diffDays === 1) tempStreak++
              else tempStreak = 1
            }
            longestStreak = Math.max(longestStreak, tempStreak)
          })

          if (uniqueDates.length > 0) {
            const lastCompDate = new Date(uniqueDates[uniqueDates.length - 1])
            const diffDays = Math.ceil((today - lastCompDate) / (1000 * 60 * 60 * 24))
            if (diffDays <= 1) currentStreak = tempStreak
          }

          return {
            tracker_id: tracker.id,
            title: tracker.title,
            strength,
            current_streak: currentStreak,
            longest_streak: longestStreak,
            total_completions: tComps.length // Show all-time total
          }
        })

        // --- CALCULATE HEATMAP DATA ---
        const heatmap = {}
        completions.forEach(c => {
          if (c.completion_date) {
            heatmap[c.completion_date] = (heatmap[c.completion_date] || 0) + 1
          }
        })

        // --- GENERATE SMART INSIGHTS ---
        const insights = []
        
        if (habitStats.length > 0) {
          const bestHabit = [...habitStats].sort((a, b) => b.strength - a.strength)[0]
          if (bestHabit.total_completions > 0) {
            insights.push(`Your strongest habit right now is "${bestHabit.title}" at ${bestHabit.strength}% strength for the last ${timeRange} days.`)
          }
          
          const highestStreak = [...habitStats].sort((a, b) => b.current_streak - a.current_streak)[0]
          if (highestStreak.current_streak > 1) {
            insights.push(`You are on a ${highestStreak.current_streak}-day streak with "${highestStreak.title}". Keep it up!`)
          }
        }

        if (completions.length > 0) {
          const dayCounts = { 0:0, 1:0, 2:0, 3:0, 4:0, 5:0, 6:0 }
          completions.forEach(c => {
            if (c.completion_date) {
              const d = new Date(c.completion_date)
              dayCounts[d.getDay()]++
            }
          })
          const bestDayIdx = Object.keys(dayCounts).reduce((a, b) => dayCounts[a] > dayCounts[b] ? a : b)
          const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
          insights.push(`You are historically most consistent on ${daysOfWeek[bestDayIdx]}s.`)
        } else {
          insights.push("Start completing trackers to generate smart insights.")
        }

        setData({
          habit_stats: habitStats.sort((a, b) => b.strength - a.strength),
          heatmap,
          insights
        })

      } catch (err) {
        console.error("Error generating analytics:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchAdvancedAnalytics()
  }, [user, timeRange]) // <-- Added timeRange so it recalculates when you click the toggle

  if (loading) return <div className="text-white/50 animate-pulse py-10">Calculating real-time analytics...</div>
  if (!data) return null

  return (
    <div className="space-y-8">
      
      {/* 1. HABIT STRENGTH CARDS */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Target className="text-[#ff4b72]" size={20} />
          <h2 className="text-xl font-semibold text-white">Habit Strength ({timeRange} Days)</h2>
          <div className="group relative">
            <Info size={16} className="text-white/40 cursor-help" />
            <div className="absolute bottom-full mb-2 w-64 p-3 bg-[#1a050a] border border-white/10 shadow-xl text-xs text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
              Strength is calculated based on how many days you completed this habit within the selected {timeRange}-day window.
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.habit_stats.map((habit) => (
            <div key={habit.tracker_id} className="card p-5 relative overflow-hidden">
              <h3 className="text-white font-medium mb-3 truncate">{habit.title}</h3>
              
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#ff4b72] rounded-full transition-all duration-1000" 
                    style={{ width: `${habit.strength}%` }} 
                  />
                </div>
                <span className="text-sm font-bold text-[#ff4b72]">{habit.strength}%</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-white/60">
                <div className="flex items-center gap-1.5">
                  <Flame size={14} className="text-orange-400" /> 
                  Streak: {habit.current_streak}d
                </div>
                <div className="flex items-center gap-1.5">
                  <TrendingUp size={14} className="text-green-400" /> 
                  Best: {habit.longest_streak}d
                </div>
                <div className="flex items-center gap-1.5">
                  <Activity size={14} className="text-blue-400" /> 
                  Total: {habit.total_completions}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. SMART INSIGHTS */}
      <div className="card p-6 md:p-8">
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#ff4b72]" /> Smart Insights
        </h2>
        <ul className="space-y-4">
          {data.insights.map((insight, idx) => (
            <motion.li 
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-start gap-3 text-white/80 bg-white/5 p-3 rounded-xl border border-white/5"
            >
              <div className="mt-1">
                <ChevronRight size={16} className="text-[#ff4b72]" />
              </div>
              <p className="text-sm leading-relaxed">{insight}</p>
            </motion.li>
          ))}
        </ul>
      </div>

      {/* 3. HEATMAP */}
      <div className="card p-6 md:p-8 overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-white">Activity Heatmap</h2>
            <p className="text-white/40 text-sm mt-1">Your overall completion consistency.</p>
          </div>
          <Calendar className="text-white/20" size={24} />
        </div>

        <div className="overflow-x-auto pb-4 custom-scrollbar">
          <div className="grid grid-rows-7 grid-flow-col gap-1 min-w-[700px]">
            {[...Array(84)].map((_, i) => {
              const d = new Date()
              d.setDate(d.getDate() - (83 - i))
              const dateStr = d.toISOString().split('T')[0]
              const count = data.heatmap[dateStr] || 0
              
              return (
                <div 
                  key={i}
                  title={`${dateStr}: ${count} activities`}
                  className={`w-3 h-3 rounded-sm ${getHeatmapColor(count)} transition-colors hover:ring-1 hover:ring-white/50 cursor-pointer`}
                />
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-white/40 mt-2 justify-end">
          <span>Less</span>
          <div className="w-3 h-3 rounded-sm bg-white/5" />
          <div className="w-3 h-3 rounded-sm bg-[#ff4b72]/30" />
          <div className="w-3 h-3 rounded-sm bg-[#ff4b72]/60" />
          <div className="w-3 h-3 rounded-sm bg-[#ff4b72]" />
          <span>More</span>
        </div>
      </div>

    </div>
  )
}