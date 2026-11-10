import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { 
  buildCalendarMatrix, 
  WEEKDAY_LABELS, 
  formatMonthYear, 
  today, 
  shiftMonth, 
  toDateKey,
  isMarkableDateKey
} from '../../lib/dateUtils'
import { CalendarDay } from './CalendarDay'

export function Calendar({ completedDates, onToggleDate }) {
  const [currentDate, setCurrentDate] = useState(today())

  const year = currentDate.getFullYear()
  const monthIndex = currentDate.getMonth()

  const cells = buildCalendarMatrix(year, monthIndex)
  const todayKey = toDateKey(today())

  const handlePrev = () => setCurrentDate(shiftMonth(currentDate, -1))
  const handleNext = () => setCurrentDate(shiftMonth(currentDate, 1))

  return (
    <div className="card p-6 md:p-8 animate-fade-in bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 px-2">
        <h2 className="text-xl md:text-2xl font-display font-bold text-white">
          {formatMonthYear(currentDate)}
        </h2>
        <div className="flex space-x-2">
          <button onClick={handlePrev} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={handleNext} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 mb-4">
        {WEEKDAY_LABELS.map((day) => (
          <div key={day} className="text-center text-[10px] md:text-xs font-semibold text-white/40 tracking-wider">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1 md:gap-2">
        {cells.map((cell) => (
          <CalendarDay
            key={cell.key}
            cell={cell}
            isCompleted={completedDates.includes(cell.key)}
            isToday={cell.key === todayKey}
            isMarkable={isMarkableDateKey(cell.key)}
            onClick={onToggleDate}
          />
        ))}
      </div>
    </div>
  )
}