import { NavLink, useLocation } from 'react-router-dom'
import {
  FlaskConical,
  IndianRupee,
  LayoutDashboard,
  Radar,
  Users,
  X,
} from 'lucide-react'

const nav = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/churn-radar', label: 'Churn Radar', icon: Radar },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/revenue-risk', label: 'Revenue Risk', icon: IndianRupee },
  { to: '/simulator', label: 'Simulator', icon: FlaskConical },
]

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const location = useLocation()

  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-[11px] font-bold tracking-wide">
              IQ
            </span>
            <div>
              <div className="text-[15px] font-semibold tracking-[0.14em]">RETAINIQ</div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-sidebar-muted">
                Retention OS
              </div>
            </div>
          </div>
          <button
            type="button"
            className="cursor-pointer rounded-md p-1 text-sidebar-muted transition-colors duration-200 hover:bg-sidebar-hover hover:text-white lg:hidden"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <p className="px-5 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-sidebar-muted">
          Workspace
        </p>
        <nav className="flex-1 space-y-0.5 px-3">
          {nav.map((item) => {
            const Icon = item.icon
            const nestedActive = item.to === '/customers' && location.pathname.startsWith('/customers/')
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to !== '/customers'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-all duration-200 ${
                    isActive || nestedActive
                      ? 'bg-sidebar-active text-white shadow-inner'
                      : 'text-slate-300 hover:translate-x-0.5 hover:bg-sidebar-hover hover:text-white'
                  }`
                }
              >
                <Icon size={16} strokeWidth={1.75} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-white/5 px-5 py-4">
          <p className="text-[11px] font-medium text-slate-300">Blinkit-style Q-commerce</p>
          <p className="mt-0.5 text-[11px] text-sidebar-muted">Live snapshot · India</p>
        </div>
      </aside>
    </>
  )
}
