import { useState, useEffect, useMemo } from 'react'
import { 
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell 
} from 'recharts'
import { Activity, Flame, CheckCircle2, Layers } from 'lucide-react'
import { format, subDays } from 'date-fns'
import { Skeleton } from '../ui/Skeleton'
import { getCompletions } from '../../lib/api'

export function AnalyticsSection({ trackers, loading: trackersLoading }) {
  const [timeRange, setTimeRange] = useState(7)
  const [rawData, setRawData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      if (!trackers.length) {
        setLoading(false)
        return
      }
      setLoading(true)
      try {
        const promises = trackers.map(t => getCompletions(t.id))
        const results = await Promise.all(promises)
        const allDates = results.flat().map(dateStr => dateStr.split('T')[0])
        setRawData(allDates)
      } catch (err) {
        console.error("Failed to load analytics data", err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [trackers])

  const stats = useMemo(() => {
    const todayStr = format(new Date(), 'yyyy-MM-dd')
    let completedToday = 0
    let totalCompletions = rawData.length

    rawData.forEach(date => {
      if (date === todayStr) completedToday++
    })

    return {
      totalTrackers: trackers.length,
      activeTrackers: trackers.length,
      completedToday,
      totalCompletions,
    }
  }, [trackers, rawData])

  const chartData = useMemo(() => {
    const data = []
    const today = new Date()
    
    const startDate = subDays(today, timeRange - 1)
    const startDateStr = format(startDate, 'yyyy-MM-dd')
    
    let baselineCount = 0
    rawData.forEach(d => {
      if (d < startDateStr) baselineCount++
    })

    let runningTotal = baselineCount

    for (let i = timeRange - 1; i >= 0; i--) {
      const date = subDays(today, i)
      const dateStr = format(date, 'yyyy-MM-dd')
      const displayDate = format(date, 'MMM d')
      
      let dailyCount = 0
      rawData.forEach(d => {
        if (d === dateStr) dailyCount++
      })

      runningTotal += dailyCount

      data.push({
        date: displayDate,
        rawDate: dateStr,
        // This makes the bar show "1" if you did ANY tracker that day
        daily: dailyCount > 0 ? 1 : 0, 
        cumulative: runningTotal
      })
    }
    return data
  }, [rawData, timeRange])

  if (trackersLoading || loading) {
    return (
      <div className="space-y-6 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-[350px] w-full" />
      </div>
    )
  }

  if (trackers.length === 0) return null

  return (
    <div className="space-y-6 mb-8 animate-fade-in">
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={<Layers className="w-4 h-4" />} label="Total Trackers" value={stats.totalTrackers} />
        <StatCard icon={<Activity className="w-4 h-4" />} label="Active Trackers" value={stats.activeTrackers} />
        <StatCard icon={<CheckCircle2 className="w-4 h-4" />} label="Completed Today" value={stats.completedToday} highlight />
        <StatCard icon={<Flame className="w-4 h-4" />} label="All-Time Completions" value={stats.totalCompletions} />
      </div>

      <div className="card p-5 md:p-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-[#ff5c7c]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 relative z-10 gap-4">
          <div>
            <h3 className="text-lg font-display font-semibold text-white">Activity Overview</h3>
            <p className="text-sm text-white/50">Your consistency over the last {timeRange} days.</p>
          </div>
          
          <div className="flex bg-black/40 p-1 rounded-lg border border-white/10">
            <button
              onClick={() => setTimeRange(7)}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${
                timeRange === 7 ? 'bg-white/10 text-white shadow-sm' : 'text-white/50 hover:text-white'
              }`}
            >
              7 Days
            </button>
            <button
              onClick={() => setTimeRange(30)}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${
                timeRange === 30 ? 'bg-white/10 text-white shadow-sm' : 'text-white/50 hover:text-white'
              }`}
            >
              30 Days
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
          
          {/* Line Chart */}
          <div className="h-[250px] w-full">
            <h4 className="text-xs font-medium text-white/50 uppercase tracking-wider mb-4">Total Progress Growth</h4>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff5c7c" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ff5c7c" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} minTickGap={20} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a050a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: '#ff5c7c' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="cumulative" 
                  stroke="#ff5c7c" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorCumulative)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart - FIXED TO SHOW 1 OR 0 */}
          <div className="h-[250px] w-full">
            <h4 className="text-xs font-medium text-white/50 uppercase tracking-wider mb-4">Daily Consistency</h4>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} minTickGap={20} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#1a050a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Bar dataKey="daily" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#ff5c7c" fillOpacity={entry.daily > 0 ? 0.9 : 0.1} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, highlight = false }) {
  return (
    <div className={`card p-4 flex items-center gap-4 ${highlight ? 'shadow-[inset_0_0_20px_rgba(255,92,124,0.1)] border-[#ff5c7c]/30' : ''}`}>
      <div className={`p-2.5 rounded-xl ${highlight ? 'bg-[#ff5c7c]/10 text-[#ff5c7c]' : 'bg-white/5 text-white/50'}`}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] text-white/50 font-medium uppercase tracking-widest mb-0.5">{label}</p>
        <p className={`text-xl font-display font-bold ${highlight ? 'text-[#ff5c7c]' : 'text-white'}`}>{value}</p>
      </div>
    </div>
  )
}