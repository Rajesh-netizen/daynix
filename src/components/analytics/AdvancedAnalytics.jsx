
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import useAuth from '../../hooks/useAuth'

import {
  Activity,
  Flame,
  Target,
  TrendingUp,
  Calendar,
  ChevronRight,
  Info
} from 'lucide-react'

import { motion } from 'framer-motion'

// --- HEATMAP COLOR ---
const getHeatmapColor = (count) => {
  if (count === 0) return 'bg-white/5'
  if (count === 1) return 'bg-[#ff4b72]/30'
  if (count === 2) return 'bg-[#ff4b72]/60'
  return 'bg-[#ff4b72]'
}

export default function AdvancedAnalytics({ timeRange = '7' }) {
  const { user } = useAuth()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  // --- FETCH ADVANCED ANALYTICS ---
  useEffect(() => {
    let isMounted = true

    async function fetchAdvancedAnalytics() {
      if (!user) {
        setLoading(false)
        return
      }

      setLoading(true)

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

          completions = compData || []
        }

        const today = new Date()
        const daysToLookBack = parseInt(timeRange)

        // --- DATE RANGE ---
        const dateRange = []

        for (let i = 0; i < daysToLookBack; i++) {
          const d = new Date()
          d.setDate(d.getDate() - i)
          dateRange.push(d.toISOString().split('T')[0])
        }

        // --- HABIT STRENGTH ---
        const habitStats = trackers.map(tracker => {
          const tComps = completions.filter(
            c => c.tracker_id === tracker.id
          )

          const compsInRange = tComps.filter(c =>
            dateRange.includes(c.completion_date)
          )

          const totalCompsInRange = compsInRange.length

          let strength = Math.round(
            (totalCompsInRange / daysToLookBack) * 100
          )

          if (strength > 100) strength = 100

          // --- STREAK CALCULATION ---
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

              const diffDays = Math.ceil(
                (currDate - prevDate) / (1000 * 60 * 60 * 24)
              )

              if (diffDays === 1) tempStreak++
              else tempStreak = 1
            }

            longestStreak = Math.max(longestStreak, tempStreak)
          })

          if (uniqueDates.length > 0) {
            const lastCompDate = new Date(
              uniqueDates[uniqueDates.length - 1]
            )

            const diffDays = Math.ceil(
              (today - lastCompDate) / (1000 * 60 * 60 * 24)
            )

            if (diffDays <= 1) currentStreak = tempStreak
          }

          return {
            tracker_id: tracker.id,
            title: tracker.title,
            strength,
            current_streak: currentStreak,
            longest_streak: longestStreak,
            total_completions: tComps.length
          }
        })

        // --- HEATMAP DATA ---
        const heatmap = {}

        completions.forEach(c => {
          if (c.completion_date) {
            heatmap[c.completion_date] =
              (heatmap[c.completion_date] || 0) + 1
          }
        })

        // --- SMART INSIGHTS ---
        const insights = []

        if (habitStats.length > 0) {
          const bestHabit = [...habitStats].sort(
            (a, b) => b.strength - a.strength
          )[0]

          if (bestHabit.total_completions > 0) {
            insights.push(
              `Your strongest habit right now is "${bestHabit.title}" at ${bestHabit.strength}% strength for the last ${timeRange} days.`
            )
          }

          const highestStreak = [...habitStats].sort(
            (a, b) => b.current_streak - a.current_streak
          )[0]

          if (highestStreak.current_streak > 1) {
            insights.push(
              `You are on a ${highestStreak.current_streak}-day streak with "${highestStreak.title}". Keep it up!`
            )
          }
        }

        if (completions.length > 0) {
          const dayCounts = {
            0: 0, 1: 0, 2: 0, 3: 0,
            4: 0, 5: 0, 6: 0
          }

          completions.forEach(c => {
            if (c.completion_date) {
              const d = new Date(c.completion_date)
              dayCounts[d.getDay()]++
            }
          })

          const bestDayIdx = Object.keys(dayCounts).reduce(
            (a, b) => dayCounts[a] > dayCounts[b] ? a : b
          )

          const daysOfWeek = [
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday"
          ]

          insights.push(
            `You are historically most consistent on ${daysOfWeek[bestDayIdx]}s.`
          )
        } else {
          insights.push(
            "Start completing trackers to generate smart insights."
          )
        }

        if (isMounted) {
          setData({
            habit_stats: habitStats.sort(
              (a, b) => b.strength - a.strength
            ),
            heatmap,
            insights
          })
        }

      } catch (err) {
        console.error("Error generating analytics:", err)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    fetchAdvancedAnalytics()

    return () => {
      isMounted = false
    }

  }, [user, timeRange])

  // --- LOADING ---
  if (loading) {
    return (
      <div className="w-full min-w-0 text-white/50 animate-pulse py-10">
        Calculating real-time analytics...
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="w-full min-w-0 max-w-full space-y-8 overflow-x-clip">

      {/* =========================================
          1. HABIT STRENGTH CARDS
      ========================================= */}

      <div className="w-full min-w-0">

        <div className="flex flex-wrap items-center gap-2 mb-4 min-w-0">

          <Target
            className="text-[#ff4b72] shrink-0"
            size={20}
          />

          <h2 className="text-xl font-semibold text-white min-w-0 break-words">
            Habit Strength ({timeRange} Days)
          </h2>

          <div className="group relative shrink-0">

            <Info
              size={16}
              className="text-white/40 cursor-help"
            />

            <div className="
              absolute bottom-full left-0 sm:left-auto sm:right-0
              mb-2 w-64 max-w-[calc(100vw-3rem)]
              p-3 bg-[#1a050a] border border-white/10
              shadow-xl text-xs text-white rounded-lg
              opacity-0 group-hover:opacity-100
              transition-opacity pointer-events-none z-50
            ">
              Strength is calculated based on how many days you completed this habit within the selected {timeRange}-day window.
            </div>

          </div>

        </div>

        <div className="
          grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
          gap-3 sm:gap-4 w-full min-w-0
        ">

          {data.habit_stats.map(habit => (

            <div
              key={habit.tracker_id}
              className="
                card w-full min-w-0
                p-4 sm:p-5
                relative overflow-hidden
              "
            >

              <h3 className="
                text-white font-medium mb-3
                truncate min-w-0
              ">
                {habit.title}
              </h3>

              {/* Strength Progress */}

              <div className="flex items-center gap-3 mb-4 min-w-0">

                <div className="
                  flex-1 min-w-0 h-2
                  bg-white/10 rounded-full overflow-hidden
                ">

                  <div
                    className="
                      h-full bg-[#ff4b72]
                      rounded-full transition-all duration-1000
                    "
                    style={{
                      width: `${habit.strength}%`
                    }}
                  />

                </div>

                <span className="
                  text-sm font-bold text-[#ff4b72]
                  shrink-0 tabular-nums
                ">
                  {habit.strength}%
                </span>

              </div>

              {/* Habit Statistics */}

              <div className="
                grid grid-cols-2 gap-x-2 gap-y-3
                text-xs text-white/60 min-w-0
              ">

                <div className="flex items-center gap-1.5 min-w-0">
                  <Flame
                    size={14}
                    className="text-orange-400 shrink-0"
                  />
                  <span className="truncate">
                    Streak: {habit.current_streak}d
                  </span>
                </div>

                <div className="flex items-center gap-1.5 min-w-0">
                  <TrendingUp
                    size={14}
                    className="text-green-400 shrink-0"
                  />
                  <span className="truncate">
                    Best: {habit.longest_streak}d
                  </span>
                </div>

                <div className="flex items-center gap-1.5 min-w-0">
                  <Activity
                    size={14}
                    className="text-blue-400 shrink-0"
                  />
                  <span className="truncate">
                    Total: {habit.total_completions}
                  </span>
                </div>

              </div>

            </div>

          ))}

        </div>

      </div>


      {/* =========================================
          2. SMART INSIGHTS
      ========================================= */}

      <div className="
        card w-full min-w-0
        p-4 sm:p-6 md:p-8
        overflow-hidden
      ">

        <h2 className="
          text-xl font-semibold text-white
          mb-6 flex items-center gap-2
        ">

          <span className="
            w-2 h-2 rounded-full
            bg-[#ff4b72] shrink-0
          " />

          Smart Insights

        </h2>

        <ul className="space-y-4 min-w-0">

          {data.insights.map((insight, idx) => (

            <motion.li
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="
                flex items-start gap-3
                text-white/80 bg-white/5
                p-3 rounded-xl border border-white/5
                min-w-0 max-w-full
              "
            >

              <div className="mt-1 shrink-0">
                <ChevronRight
                  size={16}
                  className="text-[#ff4b72]"
                />
              </div>

              <p className="
                text-sm leading-relaxed
                min-w-0 flex-1
                break-words [overflow-wrap:anywhere]
              ">
                {insight}
              </p>

            </motion.li>

          ))}

        </ul>

      </div>


      {/* =========================================
          3. ACTIVITY HEATMAP
      ========================================= */}

      <div className="
        card w-full min-w-0
        p-4 sm:p-6 md:p-8
        overflow-hidden
      ">

        <div className="
          flex items-center justify-between
          gap-3 mb-6 min-w-0
        ">

          <div className="min-w-0">

            <h2 className="text-xl font-semibold text-white">
              Activity Heatmap
            </h2>

            <p className="text-white/40 text-sm mt-1">
              Your overall completion consistency.
            </p>

          </div>

          <Calendar
            className="text-white/20 shrink-0"
            size={24}
          />

        </div>

        {/* Internal Heatmap Scrolling */}

        <div className="
          w-full min-w-0
          overflow-x-auto overflow-y-hidden
          pb-4 custom-scrollbar
          overscroll-x-contain
        ">

          <div className="
            grid grid-rows-7 grid-flow-col
            gap-1 min-w-[700px] w-max
          ">

            {[...Array(84)].map((_, i) => {

              const d = new Date()
              d.setDate(d.getDate() - (83 - i))

              const dateStr = d.toISOString().split('T')[0]
              const count = data.heatmap[dateStr] || 0

              return (
                <div
                  key={i}
                  title={`${dateStr}: ${count} activities`}
                  className={`
                    w-3 h-3 rounded-sm
                    ${getHeatmapColor(count)}
                    transition-colors
                    hover:ring-1 hover:ring-white/50
                    cursor-pointer
                  `}
                />
              )

            })}

          </div>

        </div>

        {/* Heatmap Legend */}

        <div className="
          flex flex-wrap items-center
          gap-2 text-xs text-white/40
          mt-2 justify-end
        ">

          <span>Less</span>

          <div className="w-3 h-3 rounded-sm bg-white/5 shrink-0" />

          <div className="w-3 h-3 rounded-sm bg-[#ff4b72]/30 shrink-0" />

          <div className="w-3 h-3 rounded-sm bg-[#ff4b72]/60 shrink-0" />

          <div className="w-3 h-3 rounded-sm bg-[#ff4b72] shrink-0" />

          <span>More</span>

        </div>

      </div>

    </div>
  )
}
