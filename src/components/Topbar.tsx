import { Menu, Search } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useApiHealth } from '../hooks/useApiHealth'

interface TopbarProps {
  onMenuClick: () => void
}

export default function Topbar({ onMenuClick }: TopbarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const [query, setQuery] = useState('')
  const health = useApiHealth()

  useEffect(() => {
    if (location.pathname === '/churn-radar' || location.pathname === '/customers') {
      setQuery(params.get('search') ?? '')
    }
  }, [location.pathname, params])

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const next = query.trim()
    const target = location.pathname === '/customers' ? '/customers' : '/churn-radar'
    navigate(next ? `${target}?search=${encodeURIComponent(next)}` : target)
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:h-16 lg:px-8">
      <button
        type="button"
        className="cursor-pointer rounded-lg p-2 text-slate-600 transition-colors duration-200 hover:bg-slate-100 lg:hidden"
        onClick={onMenuClick}
        aria-label="Open sidebar"
      >
        <Menu size={18} />
      </button>

      <form onSubmit={onSubmit} className="relative max-w-md flex-1">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search customers"
          className="field-muted h-9 w-full pl-9 pr-3"
          aria-label="Search customers"
        />
        <button type="submit" className="sr-only">
          Search
        </button>
      </form>

      <div className="ml-auto flex items-center gap-3">
        <span
          className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium sm:inline-flex ${
            health === 'ok'
              ? 'bg-emerald-50 text-emerald-700'
              : health === 'down'
                ? 'bg-rose-50 text-rose-700'
                : 'bg-slate-100 text-slate-500'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              health === 'ok' ? 'bg-emerald-500' : health === 'down' ? 'bg-rose-500' : 'bg-slate-400'
            }`}
          />
          {health === 'ok' ? 'API live' : health === 'down' ? 'API offline' : 'Connecting'}
        </span>
        <div className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-1 sm:pr-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
            PN
          </span>
          <div className="hidden leading-tight md:block">
            <p className="text-sm font-medium text-slate-800">Priya Nair</p>
            <p className="text-[11px] text-slate-500">Retention lead</p>
          </div>
        </div>
      </div>
    </header>
  )
}
