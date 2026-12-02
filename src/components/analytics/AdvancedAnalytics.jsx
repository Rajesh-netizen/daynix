
import { useState, useEffect, useMemo } from 'react'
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

import { motion, useReducedMotion } from 'framer-motion'

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const DAY_MS = 86400000

const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
]

// --------------------------------------------------
// DATE HELPERS
// --------------------------------------------------

const getLocalDateString = (date = new Date()) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const getDateDifference = (dateA, dateB) => {
  const a = Date.parse(`${dateA}T00:00:00.000Z`)
  const b = Date.parse(`${dateB}T00:00:00.000Z`)

  return Math.round((b - a) / DAY_MS)
}

const getDateRange = (days) => {
  const dates = new Set()
  const today = new Date()

  for (let i = 0; i < days; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)

    dates.add(getLocalDateString(date))
  }

  return dates
}

const getHeatmapDates = () => {
  const dates = []
  const today = new Date()

  for (let i = 83; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)

    dates.push(getLocalDateString(date))
  }

  return dates
}

// --------------------------------------------------
// HEATMAP COLOR
// --------------------------------------------------

const getHeatmapColor = (count) => {
  if (count === 0) return 'bg-white/5'
  if (count === 1) return 'bg-[#ff4b72]/30'
  if (count === 2) return 'bg-[#ff4b72]/60'

  return 'bg-[#ff4b72]'
}

// --------------------------------------------------
// ANALYTICS PROCESSING
// --------------------------------------------------

const calculateAnalytics = (
  trackers,
  completions,
  daysToLookBack
) => {
  const today = getLocalDateString()
  const dateRange = getDateRange(daysToLookBack)

  // Store completion information by tracker.
  const completionsByTracker = new Map()

  // Overall heatmap.
  const heatmap = Object.create(null)

  // Weekday statistics.
  const dayCounts = new Array(7).fill(0)

  // Process each completion only once.
  for (const completion of completions) {
    const trackerId = completion.tracker_id
    const date = completion.completion_date

    if (!trackerId || !date) continue

    let trackerData = completionsByTracker.get(trackerId)

    if (!trackerData) {
      trackerData = {
        dates: [],
        rangeCount: 0
      }

      completionsByTracker.set(trackerId, trackerData)
    }

    trackerData.dates.push(date)

    if (dateRange.has(date)) {
      trackerData.rangeCount++
    }

    heatmap[date] = (heatmap[date] || 0) + 1

    const weekday = new Date(
      `${date}T00:00:00.000Z`
    ).getUTCDay()

    dayCounts[weekday]++
  }

  // Calculate each habit.
  const habitStats = trackers.map(tracker => {
    const trackerData =
      completionsByTracker.get(tracker.id)

    const trackerDates = trackerData?.dates || []

    const totalCompletions = trackerDates.length

    const rangeCount = trackerData?.rangeCount || 0

    const strength = Math.min(
      100,
      Math.round(
        (rangeCount / daysToLookBack) * 100
      )
    )

    // Sort a copy only when dates exist.
    const uniqueDates = totalCompletions > 0
      ? [...new Set(trackerDates)].sort()
      : []

    let currentStreak = 0
    let longestStreak = 0
    let tempStreak = 0

    for (let i = 0; i < uniqueDates.length; i++) {
      if (i === 0) {
        tempStreak = 1
      } else {
        const difference = getDateDifference(
          uniqueDates[i - 1],
          uniqueDates[i]
        )

        tempStreak = difference === 1
          ? tempStreak + 1
          : 1
      }

      if (tempStreak > longestStreak) {
        longestStreak = tempStreak
      }
    }

    // Current streak remains active if the last
    // completion was today or yesterday.
    if (uniqueDates.length > 0) {
      const lastDate = uniqueDates[uniqueDates.length - 1]

      const daysSinceLastCompletion =
        getDateDifference(lastDate, today)

      if (
        daysSinceLastCompletion >= 0 &&
        daysSinceLastCompletion <= 1
      ) {
        currentStreak = tempStreak
      }
    }

    return {
      tracker_id: tracker.id,
      title: tracker.title,
      strength,
      current_streak: currentStreak,
      longest_streak: longestStreak,
      total_completions: totalCompletions
    }
  })

  // Sort strongest habits first.
  habitStats.sort(
    (a, b) => b.strength - a.strength
  )

  // Generate insights.
  const insights = []

  if (habitStats.length > 0) {
    const bestHabit = habitStats[0]

    if (bestHabit.total_completions > 0) {
      insights.push(
        `Your strongest habit right now is "${bestHabit.title}" at ${bestHabit.strength}% strength for the last ${daysToLookBack} days.`
      )
    }

    let highestStreak = habitStats[0]

    for (const habit of habitStats) {
      if (
        habit.current_streak >
        highestStreak.current_streak
      ) {
        highestStreak = habit
      }
    }

    if (highestStreak.current_streak > 1) {
      insights.push(
        `You are on a ${highestStreak.current_streak}-day streak with "${highestStreak.title}". Keep it up!`
      )
    }
  }

  // Most consistent weekday.
  if (completions.length > 0) {
    let bestDayIdx = 0

    for (let i = 1; i < dayCounts.length; i++) {
      if (dayCounts[i] > dayCounts[bestDayIdx]) {
        bestDayIdx = i
      }
    }

    insights.push(
      `You are historically most consistent on ${DAYS_OF_WEEK[bestDayIdx]}s.`
    )
  } else {
    insights.push(
      'Start completing trackers to generate smart insights.'
    )
  }

  return {
    habit_stats: habitStats,
    heatmap,
    insights
  }
}

// --------------------------------------------------
// ANALYTICS COMPONENT
// --------------------------------------------------

export default function AdvancedAnalytics({
  timeRange = '7'
}) {
  const { user } = useAuth()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  const shouldReduceMotion = useReducedMotion()

  // ------------------------------------------------
  // MEMOIZED VALUES
  // ------------------------------------------------

  const daysToLookBack = useMemo(() => {
    const parsedRange = Number.parseInt(timeRange, 10)

    return Number.isFinite(parsedRange) && parsedRange > 0
      ? Math.min(parsedRange, 365)
      : 7
  }, [timeRange])

  const heatmapDates = useMemo(
    () => getHeatmapDates(),
    []
  )

  // ------------------------------------------------
  // FETCH ANALYTICS
  // ------------------------------------------------

  useEffect(() => {
    let isMounted = true

    const fetchAdvancedAnalytics = async () => {
      if (!user?.id) {
        setData(null)
        setLoading(false)
        return
      }

      setLoading(true)

      try {
        // 1. Fetch trackers.
        const {
          data: trackers,
          error: trackerError
        } = await supabase
          .from('trackers')
          .select('id, title')
          .eq('user_id', user.id)

        if (trackerError) throw trackerError

        const safeTrackers = trackers || []

        // 2. Fetch completions only when trackers exist.
        let completions = []

        if (safeTrackers.length > 0) {
          const trackerIds = safeTrackers.map(
            tracker => tracker.id
          )

          const {
            data: completionData,
            error: completionError
          } = await supabase
            .from('completions')
            .select('tracker_id, completion_date')
            .in('tracker_id', trackerIds)

          if (completionError) throw completionError

          completions = completionData || []
        }

        if (!isMounted) return

        // 3. Process analytics.
        const analytics = calculateAnalytics(
          safeTrackers,
          completions,
          daysToLookBack
        )

        if (isMounted) {
          setData(analytics)
        }

      } catch (error) {
        console.error(
          'Error generating analytics:',
          error
        )

        if (isMounted) {
          setData(null)
        }

      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchAdvancedAnalytics()

    return () => {
      isMounted = false
    }

  }, [user?.id, daysToLookBack])

  // ------------------------------------------------
  // MEMOIZED HEATMAP DATA
  // ------------------------------------------------

  const heatmapItems = useMemo(() => {
    if (!data) return []

    return heatmapDates.map(dateString => ({
      dateString,
      count: data.heatmap[dateString] || 0
    }))
  }, [data, heatmapDates])

  // ------------------------------------------------
  // LOADING
  // ------------------------------------------------

  if (loading) {
    return (
      <div className="w-full min-w-0 text-white/50 animate-pulse py-10">
        Calculating real-time analytics...
      </div>
    )
  }

  if (!data) return null

  // ------------------------------------------------
  // UI
  // ------------------------------------------------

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
              initial={
                shouldReduceMotion
                  ? false
                  : { opacity: 0, x: -10 }
              }
              animate={{ opacity: 1, x: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { delay: idx * 0.1 }
              }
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

            {heatmapItems.map(({ dateString, count }) => (

              <div
                key={dateString}
                title={`${dateString}: ${count} activities`}
                className={`
                  w-3 h-3 rounded-sm
                  ${getHeatmapColor(count)}
                  transition-colors
                  hover:ring-1 hover:ring-white/50
                  cursor-pointer
                `}
              />

            ))}

          </div>

        </div>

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
