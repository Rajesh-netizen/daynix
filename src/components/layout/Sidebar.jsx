import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Settings, LogOut } from 'lucide-react'
import useAuth from '../../hooks/useAuth'

export function Sidebar() {
  const { signOut } = useAuth()

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ]

  return (
    <aside className="hidden md:flex flex-col w-64 bg-ink-950/40 backdrop-blur-xl border-r border-ink-800/60 h-screen sticky top-0">
      <div className="p-8">
        <h1 className="font-display text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
          <span className="w-3 h-3 rounded-full bg-accent-500 shadow-[0_0_12px_rgba(0,212,255,0.8)]"></span> 
          DAYNIX
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-1.5 mt-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium group ${
                isActive
                  ? 'bg-ink-800/80 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                  : 'text-ink-400 hover:text-white hover:bg-ink-900/50'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`w-5 h-5 transition-colors ${isActive ? 'text-accent-400' : 'text-ink-500 group-hover:text-ink-300'}`} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-ink-800/60">
        <button
          onClick={signOut}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-all text-sm font-medium text-ink-400 hover:text-danger-400 hover:bg-danger-500/10 group"
        >
          <LogOut className="w-5 h-5 text-ink-500 group-hover:text-danger-400 transition-colors" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}