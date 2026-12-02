import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { IndianRupee, RefreshCw, ShieldAlert, ShieldX, Wallet } from 'lucide-react'
import ActionPill from '../components/ActionPill'
import ChartCard from '../components/ChartCard'
import EmptyState from '../components/EmptyState'
import KpiCard from '../components/KpiCard'
import LoadingState from '../components/LoadingState'
import PageHeader from '../components/PageHeader'
import RiskBadge from '../components/RiskBadge'
import { getCustomers, getRevenueRisk } from '../services/api'
import { getErrorMessage } from '../lib/errors'
import { chartTooltipStyle, RISK_COLORS } from '../lib/charts'
import { formatINR, formatNumber, formatPercent } from '../lib/format'
import type { CustomerListItem, RevenueBreakdown, RevenueRiskAnalytics } from '../types'

const tooltipStyle = chartTooltipStyle

function HorizontalBars({ data, fill }: { data: RevenueBreakdown[]; fill?: string }) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 4 }}>
          <CartesianGrid stroke="#e2e8f0" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => formatINR(v)}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={108}
            tick={{ fill: '#334155', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value, _, item) => [
              formatINR(Number(value)),
              `${formatNumber(item.payload.customers)} customers`,
            ]}
          />
          <Bar
            dataKey="revenue_at_risk"
            name="Revenue at risk"
            fill={fill ?? '#1e293b'}
            radius={[0, 6, 6, 0]}
            maxBarSize={18}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default function RevenueRisk() {
  const navigate = useNavigate()
  const [analytics, setAnalytics] = useState<RevenueRiskAnalytics | null>(null)
  const [top, setTop] = useState<CustomerListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const [risk, customers] = await Promise.all([
        getRevenueRisk(),
        getCustomers({ sort_by: 'revenue_at_risk', sort_dir: 'desc', limit: 10 }),
      ])
      setAnalytics(risk)
      setTop(customers.items)
    } catch (err) {
      setAnalytics(null)
      setTop([])
      setError(getErrorMessage(err, 'Could not load revenue-risk analytics from the RetainIQ API.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const recoverableShare =
    analytics && analytics.total_revenue_at_risk > 0
      ? analytics.potentially_recoverable_revenue / analytics.total_revenue_at_risk
      : 0

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        kicker="Finance"
        title="Revenue risk"
        subtitle="Connect predicted churn to rupees at stake — where the book is exposed, and what a save campaign could recover."
        action={
          <button type="button" onClick={() => void load()} className="btn-secondary">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        }
      />

      {loading ? <LoadingState variant="dashboard" kpis={4} label="Loading revenue risk" /> : null}

      {error && !loading ? (
        <EmptyState
          title="Revenue risk unavailable"
          description={error}
          action={
            <button type="button" onClick={() => void load()} className="btn-primary">
              Retry
            </button>
          }
        />
      ) : null}

      {analytics && !loading ? (
        <>
          <div className="kpi-stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Total revenue at risk"
              value={formatINR(analytics.total_revenue_at_risk)}
              hint="Next-30-day GMV tied to predicted churn"
              icon={<IndianRupee size={16} />}
              tone="danger"
            />
            <KpiCard
              label="Critical risk revenue"
              value={formatINR(analytics.critical_risk_revenue)}
              hint="Exposure in the Critical band"
              icon={<ShieldX size={16} />}
              tone="danger"
            />
            <KpiCard
              label="High risk revenue"
              value={formatINR(analytics.high_risk_revenue)}
              hint="Exposure in the High band"
              icon={<ShieldAlert size={16} />}
              tone="warning"
            />
            <KpiCard
              label="Potentially recoverable"
              value={formatINR(analytics.potentially_recoverable_revenue)}
              hint={`${formatPercent(recoverableShare)} of at-risk revenue if typical interventions land`}
              icon={<Wallet size={16} />}
              tone="success"
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <ChartCard title="Revenue at risk by city" subtitle="Where rupee exposure is concentrated">
              {analytics.by_city.length === 0 ? (
                <EmptyState compact title="No city breakdown" description="City exposure appears after metrics are computed." />
              ) : (
                <HorizontalBars data={analytics.by_city} />
              )}
            </ChartCard>
            <ChartCard title="Revenue at risk by segment" subtitle="Which customer types carry the book">
              {analytics.by_segment.length === 0 ? (
                <EmptyState compact title="No segment breakdown" description="Segment exposure appears after metrics are computed." />
              ) : (
                <HorizontalBars data={analytics.by_segment} fill="#334155" />
              )}
            </ChartCard>
            <ChartCard title="Revenue at risk by risk level" subtitle="Churn band × rupees">
              {analytics.by_risk_level.length === 0 ? (
                <EmptyState compact title="No risk mix" description="Risk-band revenue appears after metrics are computed." />
              ) : (
                <div className="relative h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.by_risk_level}
                        dataKey="revenue_at_risk"
                        nameKey="label"
                        innerRadius={58}
                        outerRadius={84}
                        paddingAngle={2}
                        stroke="#fff"
                        strokeWidth={2}
                      >
                        {analytics.by_risk_level.map((entry) => (
                          <Cell key={entry.label} fill={RISK_COLORS[entry.label] ?? '#94a3b8'} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(value, name) => [formatINR(Number(value)), String(name)]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-x-0 bottom-1 flex flex-wrap justify-center gap-x-3 gap-y-1">
                    {analytics.by_risk_level.map((entry) => (
                      <span key={entry.label} className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ background: RISK_COLORS[entry.label] ?? '#94a3b8' }}
                        />
                        {entry.label} · {formatINR(entry.revenue_at_risk)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </ChartCard>
          </div>

          <section className="card overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-900">Top revenue at risk customers</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Highest rupee exposure first — these are the accounts a save campaign should hit first.
              </p>
            </div>
            {top.length === 0 ? (
              <div className="p-6">
                <EmptyState compact title="No customers yet" description="Seed the database to populate this list." />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table-grid min-w-[860px]">
                  <thead>
                    <tr>
                      <th scope="col">Customer</th>
                      <th scope="col">City</th>
                      <th scope="col" className="text-right">
                        LTV
                      </th>
                      <th scope="col">Churn probability</th>
                      <th scope="col" className="text-right">
                        Revenue at risk
                      </th>
                      <th scope="col">Recommended action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {top.map((row) => (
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
                          <div className="text-xs text-slate-500">{row.segment ?? '—'}</div>
                        </td>
                        <td className="text-slate-600">{row.city ?? '—'}</td>
                        <td className="text-right tabular-nums text-slate-700">
                          {formatINR(row.total_spend ?? 0)}
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <RiskBadge risk={row.churn_risk} />
                            <span className="tabular-nums text-xs font-semibold text-slate-800">
                              {formatPercent(row.churn_probability)}
                            </span>
                          </div>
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
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}
