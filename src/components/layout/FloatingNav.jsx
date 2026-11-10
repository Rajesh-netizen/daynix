import { NavLink } from 'react-router-dom'
import { Home, CalendarDays, Library, ListTodo, Plus } from 'lucide-react'
import { motion } from 'framer-motion'

export function FloatingNav({ onPlusClick }) {
  const navItems = [
    { to: '/dashboard', icon: Home, label: 'Home' }, // Points to the dashboard now
    { to: '/tracks', icon: ListTodo, label: 'Tracks' },
    { to: '/library', icon: Library, label: 'Library' },
    { to: '/calendar', icon: CalendarDays, label: 'Calendar' },
  ]

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[95%] max-w-[460px] z-50">
      <div className="relative flex items-center justify-between p-2 rounded-[40px] 
                      bg-[#1a050a]/80 backdrop-blur-2xl border border-white/20 
                      shadow-[0_0_20px_rgba(255,255,255,0.1),inset_0_0_10px_rgba(255,255,255,0.05)]">
        
        <div className="flex items-center justify-between flex-1 px-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative flex items-center justify-center px-3 py-3 rounded-full transition-colors ${
                  isActive ? 'text-[#1a050a]' : 'text-white/60 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="active-nav-pill"
                      className="absolute inset-0 bg-[#ffe5e5] rounded-full shadow-[0_0_15px_rgba(255,229,229,0.8)]"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-2">
                    <item.icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                    {isActive && <span className="text-sm font-bold whitespace-nowrap">{item.label}</span>}
                  </div>
                </>
              )}
            </NavLink>
          ))}
        </div>

        <button
          onClick={onPlusClick}
          className="relative flex items-center justify-center w-14 h-14 rounded-full 
                     bg-gradient-to-br from-[#ff5c7c] to-[#e8264a] text-white
                     shadow-[0_0_20px_rgba(255,92,124,0.6),inset_0_2px_4px_rgba(255,255,255,0.4)]
                     transition-transform hover:scale-105 active:scale-95 shrink-0 ml-1"
        >
          <Plus className="w-7 h-7" />
          <div className="absolute inset-0 rounded-full border border-white/20 pointer-events-none" />
        </button>
      </div>
    </div>
  )
}