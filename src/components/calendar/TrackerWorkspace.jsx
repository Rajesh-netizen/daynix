import { Link } from 'react-router-dom'
import { ArrowLeft, Flame, Trophy, CheckCircle2, Target } from 'lucide-react'

export function TrackerWorkspace({ tracker, stats }) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Link to="/" className="inline-flex items-center text-sm text-white/50 hover:text-white mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
        </Link>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">{tracker.title}</h1>
        {tracker.description && <p className="text-white/50 text-lg">{tracker.description}</p>}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-5 flex flex-col items-center text-center bg-white/5 backdrop-blur-md border border-white/10">
          <div className="p-2 bg-white/5 rounded-full mb-3 text-[#ff5c7c] shadow-[0_0_15px_rgba(255,92,124,0.2)]">
            <Flame className="w-5 h-5" />
          </div>
          <div className="text-2xl font-display font-bold text-white mb-1">{stats.current}</div>
          <div className="text-xs text-white/50 font-medium uppercase tracking-wider">Current Streak</div>
        </div>
        
        <div className="card p-5 flex flex-col items-center text-center bg-white/5 backdrop-blur-md border border-white/10">
          <div className="p-2 bg-white/5 rounded-full mb-3 text-white">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="text-2xl font-display font-bold text-white mb-1">{stats.longest}</div>
          <div className="text-xs text-white/50 font-medium uppercase tracking-wider">Best Streak</div>
        </div>

        <div className="card p-5 flex flex-col items-center text-center bg-white/5 backdrop-blur-md border border-white/10">
          <div className="p-2 bg-white/5 rounded-full mb-3 text-white">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="text-2xl font-display font-bold text-white mb-1">{stats.total}</div>
          <div className="text-xs text-white/50 font-medium uppercase tracking-wider">Total Days</div>
        </div>

        <div className="card p-5 flex flex-col items-center text-center relative overflow-hidden bg-white/5 backdrop-blur-md border border-white/10">
          <div className="p-2 bg-white/5 rounded-full mb-3 text-[#ff5c7c] shadow-[0_0_15px_rgba(255,92,124,0.2)]">
            <Target className="w-5 h-5" />
          </div>
          <div className="text-2xl font-display font-bold text-white mb-1">{stats.month.percentage}%</div>
          <div className="text-xs text-white/50 font-medium uppercase tracking-wider">This Month</div>
          
          {/* Subtle background progress bar for the percentage card */}
          <div className="absolute bottom-0 left-0 h-1 bg-white/5 w-full">
             <div className="h-full bg-[#ff5c7c] shadow-[0_0_10px_rgba(255,92,124,0.6)] transition-all duration-1000" style={{ width: `${stats.month.percentage}%` }} />
          </div>
        </div>
      </div>
    </div>
  )
}