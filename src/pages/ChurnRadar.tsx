import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  IndianRupee,
  Search,
  ShieldAlert,
  ShieldX,
  TriangleAlert,
  X,
} from 'lucide-react'
import EmptyState from '../components/EmptyState'
import KpiCard from '../components/KpiCard'
import LoadingState from '../components/LoadingState'
import PageHeader from '../components/PageHeader'
import RiskBadge from '../components/RiskBadge'
import ActionPill from '../components/ActionPill'
import { getCustomers } from '../services/api'
import { getErrorMessage } from '../lib/errors'
import { formatINR, formatNumber, formatPercent, formatRecency } from '../lib/format'
import type { CustomerListItem, RadarSummary } from '../types'

const PAGE_SIZE = 25
const CITIES = ['Bangalore', 'Hyderabad', 'Mumbai', 'Delhi', 'Pune', 'Chennai', 'Kolkata']
const SEGMENTS = ['New', 'Occasional', 'Regular', 'Frequent', 'Loyal', 'At Risk']
const RISKS = ['Critical', 'High', 'Medium', 'Low']

const SORT_DEFAULT_DIR: Record<string, 'asc' | 'desc'> = {
  churn_probability: 'desc',
  revenue_at_risk: 'desc',
  recency_days: 'desc',
  orders_last_30_days: 'desc',
  average_order_value: 'desc',
  name: 'asc',
  city: 'asc',
  segment: 'asc',
  churn_risk: 'desc',
}

function probabilityTone(risk: string) {
  if (risk === 'Critical') return 'bg-rose-500'
  if (risk === 'High') return 'bg-orange-500'
  if (risk === 'Medium') return 'bg-amber-500'
  return 'bg-emerald-500'
}

function SortLabel({
  id,
  label,
  current,
  dir,
  onSort,
  align = 'left',
}: {
  id: string
  label: string
  current: string
  dir: string
  onSort: (id: string) => void
  align?: 'left' | 'right'
}) {
  const active = current === id
  return (
    <button
      type="button"
      onClick={() => onSort(id)}
      className={`inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold uppercase tracking-wider transition-colors duration-150 ${
        align === 'right' ? 'ml-auto' : ''
      } ${active ? 'text-slate-700' : 'text-slate-400 hover:text-slate-700'}`}
    >
      {label}
      <ChevronsUpDown size={11} className={active ? 'opacity-100' : 'opacity-40'} />
      {active ? <span className="normal-case tracking-normal">{dir === 'asc' ? '↑' : '↓'}</span> : null}
    </button>
  )
}

const emptySummary: RadarSummary = { critical: 0, high: 0, medium: 0, revenue_at_risk: 0 }

interface ChurnRadarProps {
  mode?: 'radar' | 'customers'
}

export default function ChurnRadar({ mode = 'radar' }: ChurnRadarProps) {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const search = params.get('search') ?? ''
  const city = params.get('city') ?? ''
  const segment = params.get('segment') ?? ''
  const risk = params.get('risk') ?? ''
  const sortBy = params.get('sort') ?? 'churn_probability'
  const sortDir = params.get('dir') === 'asc' ? 'asc' : 'desc'
  const page = Math.max(1, Number(params.get('page') ?? '1') || 1)

  const [searchInput, setSearchInput] = useState(search)
  const [items, setItems] = useState<CustomerListItem[]>([])
  const [total, setTotal] = useState(0)
  const [summary, setSummary] = useState<RadarSummary>(emptySummary)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    setSearchInput(search)
  }, [search])

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setParams((prev) => {
        const current = prev.get('search') ?? ''
        if (searchInput === current) return prev
        const next = new URLSearchParams(prev)
        if (searchInput.trim()) next.set('search', searchInput.trim())
        else next.delete('search')
        next.delete('page')
        return next
      }, { replace: true })
    }, 350)
    return () => window.clearTimeout(handle)
  }, [searchInput, setParams])

  useEffect(() => {
    let cancelled = false
    async function load() {
      const silent = items.length > 0
      if (!silent) setLoading(true)
      setError(null)
      try {
        const data = await getCustomers({
          search: search || undefined,
          city: city || undefined,
          segment: segment || undefined,
          risk: risk || undefined,
          limit: PAGE_SIZE,
          offset: (page - 1) * PAGE_SIZE,
          sort_by: sortBy,
          sort_dir: sortDir,
        })
        if (cancelled) return
        setItems(data.items)
        setTotal(data.total)
        setSummary(data.summary ?? emptySummary)
      } catch (err) {
        if (!cancelled) {
          setItems([])
          setTotal(0)
          setSummary(emptySummary)
          setError(getErrorMessage(err, 'Could not load customers from the RetainIQ API.'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [search, city, segment, risk, page, sortBy, sortDir, reloadKey])

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const to = Math.min(page * PAGE_SIZE, total)
  const filtersActive = Boolean(search || city || segment || risk)

  function patch(update: Record<string, string | null>, resetPage = true) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(update)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (resetPage) next.delete('page')
    setParams(next)
  }

  function onSort(id: string) {
    if (sortBy === id) {
      patch({ sort: id, dir: sortDir === 'asc' ? 'desc' : 'asc' })
      return
    }
    patch({ sort: id, dir: SORT_DEFAULT_DIR[id] ?? 'desc' })
  }

  const selectClass = 'field min-w-[9.5rem]'

  const rangeLabel = useMemo(() => {
    if (error) return 'Could not reach the API'
    if (total === 0) return 'No matching customers'
    return `Showing ${formatNumber(from)}–${formatNumber(to)} of ${formatNumber(total)}`
  }, [error, from, to, total])

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <PageHeader
        kicker={mode === 'customers' ? 'Directory' : 'Monitoring'}
        title={mode === 'customers' ? 'Customers' : 'Churn Radar'}
        subtitle={
          mode === 'customers'
            ? 'Search and filter the live book. Open a row for the 360 view and recommended save.'
            : 'Identify customers most likely to churn and prioritize retention opportunities.'
        }
      />

      {loading && items.length === 0 ? (
        <LoadingState variant="radar" rows={8} label="Loading customers" />
      ) : (
        <>
          <div className="kpi-stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Critical risk"
              value={formatNumber(summary.critical)}
              hint="Needs an intervention this week"
              icon={<ShieldX size={16} />}
              tone="danger"
            />
            <KpiCard
              label="High risk"
              value={formatNumber(summary.high)}
              hint="Likely to lapse without a save"
              icon={<ShieldAlert size={16} />}
              tone="warning"
            />
            <KpiCard
              label="Medium risk"
              value={formatNumber(summary.medium)}
              hint="Watch and nudge if they go quiet"
              icon={<TriangleAlert size={16} />}
            />
            <KpiCard
              label="Revenue at risk"
              value={formatINR(summary.revenue_at_risk)}
              hint={filtersActive ? 'In the current filter set' : 'Across the current book'}
              icon={<IndianRupee size={16} />}
              tone="danger"
            />
          </div>

          <section className="card overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-3">
              <div className="relative min-w-[220px] flex-1">
                <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search customers"
                  className="field-muted w-full pl-8 pr-3"
                />
              </div>
              <select value={city} onChange={(e) => patch({ city: e.target.value || null })} className={selectClass}>
                <option value="">All cities</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select value={segment} onChange={(e) => patch({ segment: e.target.value || null })} className={selectClass}>
                <option value="">All segments</option>
                {SEGMENTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select value={risk} onChange={(e) => patch({ risk: e.target.value || null })} className={selectClass}>
                <option value="">All risk levels</option>
                {RISKS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              {filtersActive ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('')
                    setParams(new URLSearchParams())
                  }}
                  className="btn-ghost"
                >
                  <X size={14} />
                  Clear
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5 text-xs text-slate-500">
              <span>{rangeLabel}</span>
              <span className="hidden sm:inline">Click a row to open the customer 360</span>
            </div>

            {error ? (
              <div className="p-6">
                <EmptyState
                  title="Customers unavailable"
                  description={error}
                  action={
                    <button type="button" onClick={() => setReloadKey((n) => n + 1)} className="btn-primary">
                      Retry
                    </button>
                  }
                />
              </div>
            ) : null}

            {!error && items.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No customers in this view"
                  description="Try clearing filters or searching a different name."
                />
              </div>
            ) : null}

            {!error && items.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="table-grid min-w-[1100px]">
                  <thead className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur">
                    <tr>
                      <th scope="col">
                        <SortLabel id="name" label="Customer" current={sortBy} dir={sortDir} onSort={onSort} />
                      </th>
                      <th scope="col">
                        <SortLabel id="city" label="City" current={sortBy} dir={sortDir} onSort={onSort} />
                      </th>
                      <th scope="col">
                        <SortLabel id="segment" label="Segment" current={sortBy} dir={sortDir} onSort={onSort} />
                      </th>
                      <th scope="col">
                        <SortLabel id="recency_days" label="Last order" current={sortBy} dir={sortDir} onSort={onSort} />
                      </th>
                      <th scope="col" className="text-right">
                        <SortLabel
                          id="orders_last_30_days"
                          label="Orders / 30d"
                          current={sortBy}
                          dir={sortDir}
                          onSort={onSort}
                          align="right"
                        />
                      </th>
                      <th scope="col" className="text-right">
                        <SortLabel
                          id="average_order_value"
                          label="AOV"
                          current={sortBy}
                          dir={sortDir}
                          onSort={onSort}
                          align="right"
                        />
                      </th>
                      <th scope="col">
                        <SortLabel
                          id="churn_probability"
                          label="Churn probability"
                          current={sortBy}
                          dir={sortDir}
                          onSort={onSort}
                        />
                      </th>
                      <th scope="col">
                        <SortLabel id="churn_risk" label="Risk" current={sortBy} dir={sortDir} onSort={onSort} />
                      </th>
                      <th scope="col" className="text-right">
                        <SortLabel
                          id="revenue_at_risk"
                          label="Revenue at risk"
                          current={sortBy}
                          dir={sortDir}
                          onSort={onSort}
                          align="right"
                        />
                      </th>
                      <th scope="col">Recommended action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => navigate(`/customers/${row.id}`)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            navigate(`/customers/${row.id}`)
                          }
                        }}
                        tabIndex={0}
                        className="clickable"
                      >
                        <td>
                          <div className="font-medium text-slate-900">{row.name}</div>
                          <div className="text-[11px] text-slate-400">#{row.id}</div>
                        </td>
                        <td className="text-slate-600">{row.city ?? '—'}</td>
                        <td className="text-slate-600">{row.segment ?? '—'}</td>
                        <td className="whitespace-nowrap text-slate-600">
                          {formatRecency(row.recency_days ?? 0)}
                        </td>
                        <td className="text-right tabular-nums text-slate-700">{row.orders_last_30_days}</td>
                        <td className="text-right tabular-nums text-slate-700">
                          {formatINR(row.average_order_value)}
                        </td>
                        <td>
                          <div className="flex min-w-[7.5rem] items-center gap-2">
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full ${probabilityTone(row.churn_risk)}`}
                                style={{ width: `${Math.min(row.churn_probability * 100, 100)}%` }}
                              />
                            </div>
                            <span className="tabular-nums text-xs font-semibold text-slate-800">
                              {formatPercent(row.churn_probability)}
                            </span>
                          </div>
                        </td>
                        <td>
                          <RiskBadge risk={row.churn_risk} />
                        </td>
                        <td className="text-right font-medium tabular-nums text-slate-900">
                          {formatINR(row.revenue_at_risk)}
                        </td>
                        <td>
                          <ActionPill action={row.recommended_action ?? 'NO_ACTION'} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            {!error && total > 0 ? (
              <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
                <p className="text-xs text-slate-500">
                  Page {formatNumber(page)} of {formatNumber(pageCount)}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => patch({ page: String(page - 1) }, false)}
                    className="btn-secondary h-8 px-2.5"
                  >
                    <ChevronLeft size={14} />
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= pageCount}
                    onClick={() => patch({ page: String(page + 1) }, false)}
                    className="btn-secondary h-8 px-2.5"
                  >
                    Next
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ) : null}
          </section>
        </>
      )}
    </div>
  )
}
