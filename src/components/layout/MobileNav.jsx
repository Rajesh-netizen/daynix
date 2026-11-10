import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Settings } from 'lucide-react'

export function MobileNav() {
  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Home' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ]

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-ink-950/80 backdrop-blur-xl border-t border-ink-800/60 safe-bottom z-50 flex items-center justify-around h-16">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center w-full h-full space-y-1 text-xs font-medium transition-colors ${
              isActive ? 'text-accent-400' : 'text-ink-500 hover:text-ink-300'
            }`
          }
        >
          <item.icon className="w-5 h-5" />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}