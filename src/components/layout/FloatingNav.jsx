import { Home, List, BarChart2, Calendar, Plus } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export function FloatingNav({ onPlusClick }) {
  // Base styles for the nav items
  const baseClass = "flex flex-col items-center justify-center transition-all duration-300 rounded-full"
  
  // Active state: White pill with black icon
  const activeClass = "bg-white text-black shadow-lg px-5 py-2.5 sm:px-6 sm:py-3"
  
  // Inactive state: Transparent with faded white icon
  const inactiveClass = "text-white/40 hover:text-white px-4 py-2.5 sm:px-5 sm:py-3"

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-auto max-w-[95vw]">
      <div className="flex items-center justify-between gap-1 sm:gap-2 p-1.5 rounded-full bg-[#140308]/90 backdrop-blur-2xl border border-white/10 shadow-[0_20px_40px_rgba(0,0,0,0.6)]">
        
        {/* Home */}
        <NavLink 
          to="/dashboard" 
          data-tour="nav-home"
          className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}
        >
          {({ isActive }) => (
            <>
              <Home size={20} strokeWidth={isActive ? 2.5 : 2} />
              {isActive && <span className="text-xs font-semibold ml-2">Home</span>}
            </>
          )}
        </NavLink>

        {/* Tracks */}
        <NavLink 
          to="/tracks" 
          data-tour="nav-tasks"
          className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}
        >
          {({ isActive }) => (
            <>
              <List size={20} strokeWidth={isActive ? 2.5 : 2} />
              {isActive && <span className="text-xs font-semibold ml-2">Tracks</span>}
            </>
          )}
        </NavLink>

        {/* Library / Analytics */}
        <NavLink 
          to="/library" 
          data-tour="nav-library"
          className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}
        >
          {({ isActive }) => (
            <>
              <BarChart2 size={20} strokeWidth={isActive ? 2.5 : 2} />
              {isActive && <span className="text-xs font-semibold ml-2">Library</span>}
            </>
          )}
        </NavLink>

        {/* Calendar */}
        <NavLink 
          to="/calendar" 
          data-tour="nav-calendar"
          className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}
        >
          {({ isActive }) => (
            <>
              <Calendar size={20} strokeWidth={isActive ? 2.5 : 2} />
              {isActive && <span className="text-xs font-semibold ml-2">Calendar</span>}
            </>
          )}
        </NavLink>

        {/* Create (+) Button */}
        <button 
          onClick={onPlusClick}
          data-tour="nav-create"
          className="ml-1 sm:ml-2 w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-full bg-gradient-to-tr from-[#ff4b72] to-[#ff6b8b] flex items-center justify-center text-white shadow-[0_0_20px_rgba(255,75,114,0.4)] hover:scale-105 active:scale-95 transition-all"
          aria-label="Create new tracker"
        >
          <Plus size={24} strokeWidth={2.5} />
        </button>

      </div>
    </div>
  )
}