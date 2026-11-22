import { useState } from 'react'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react'

export default function CalendarPage() {
  const [view, setView] = useState('month')
  const [currentDate, setCurrentDate] = useState(new Date())

  // Generate days for the current month
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate()
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay()

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const daysInMonth = getDaysInMonth(year, month)
  const firstDay = getFirstDayOfMonth(year, month)

  const days = []
  // Empty slots for days before the 1st
  for (let i = 0; i < firstDay; i++) days.push(null)
  // Days of the month
  for (let i = 1; i <= daysInMonth; i++) days.push(i)

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 pt-12 pb-32">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">Calendar</h1>
          <p className="text-white/50 text-sm">View your consistency and scheduled activities.</p>
        </div>
        <div className="p-3 rounded-2xl bg-white/5 border border-white/10 hidden md:flex items-center justify-center">
          <CalendarIcon className="text-[#ff4b72]" size={24} />
        </div>
      </div>

      {/* Calendar Card */}
      <div className="card p-6 md:p-8">
        
        {/* Calendar Controls (With data-tour attribute) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8" data-tour="calendar-view-toggles">
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              <ChevronLeft size={20} className="text-white" />
            </button>
            <h2 className="text-xl font-semibold text-white min-w-[150px] text-center">
              {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h2>
            <button 
              onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              <ChevronRight size={20} className="text-white" />
            </button>
          </div>

          <div className="flex bg-black/20 p-1 rounded-xl border border-white/5 w-fit">
            <button 
              onClick={() => setView('month')}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${view === 'month' ? 'bg-white/10 text-white shadow-sm' : 'text-white/40 hover:text-white'}`}
            >
              Month
            </button>
            <button 
              onClick={() => setView('week')}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${view === 'week' ? 'bg-white/10 text-white shadow-sm' : 'text-white/40 hover:text-white'}`}
            >
              Week
            </button>
          </div>
        </div>

        {/* Calendar Grid (With data-tour attribute) */}
        <div data-tour="calendar-grid">
          
          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-2 md:gap-4 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs font-semibold text-white/40 uppercase tracking-wider">
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-2 md:gap-4">
            {days.map((day, index) => {
              // Check if this is "today"
              const isToday = day === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear()
              
              return (
                <div 
                  key={index} 
                  className={`
                    aspect-square rounded-2xl flex flex-col items-center justify-center relative
                    border transition-all cursor-pointer
                    ${day === null ? 'border-transparent bg-transparent pointer-events-none' : 
                      isToday 
                      ? 'border-[#ff4b72]/50 bg-[#ff4b72]/10 text-[#ff4b72] shadow-[0_0_20px_rgba(255,75,114,0.15)]' 
                      : 'border-white/5 bg-white/[0.02] text-white/70 hover:bg-white/[0.05] hover:border-white/20'}
                  `}
                >
                  {day && (
                    <>
                      <span className={`text-lg font-medium ${isToday ? 'text-[#ff4b72]' : 'text-white'}`}>
                        {day}
                      </span>
                      
                      {/* Mock Activity Dots */}
                      {day % 3 === 0 && (
                        <div className="flex gap-1 mt-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-[#ff4b72]" />
                          <div className="w-1.5 h-1.5 rounded-full bg-[#ff4b72]/50" />
                        </div>
                      )}
                    </>
                  )}
                </div>
              )
            })}
          </div>
          
        </div>
      </div>
    </div>
  )
}