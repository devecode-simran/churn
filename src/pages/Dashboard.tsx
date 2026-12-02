import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Activity,
  IndianRupee,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react'
import ChartCard from '../components/ChartCard'
import CustomerRow from '../components/CustomerRow'
import EmptyState from '../components/EmptyState'
import KpiCard from '../components/KpiCard'
import LoadingState from '../components/LoadingState'
import ModelCard from '../components/ModelCard'
import PageHeader from '../components/PageHeader'
import {
  getChurnModel,
  getChurnTrend,
  getCustomers,
  getDashboardInsights,
  getDashboardSummary,
  getRevenueByCity,
  getRiskDistribution,
} from '../services/api'
import { chartTooltipStyle, RISK_COLORS } from '../lib/charts'
import { getErrorMessage } from '../lib/errors'
import { formatINR, formatMonth, formatNumber, formatPercent, monthOverMonth } from '../lib/format'
import type {
  ChurnModelInfo,
  ChurnTrendPoint,
  CityRevenue,
  CustomerListItem,
  DashboardSummary,
  Insight,
  RiskDistribution,
} from '../types'

interface DashboardData {
  summary: DashboardSummary
  trend: ChurnTrendPoint[]
  risk: RiskDistribution
  cities: CityRevenue[]
  watchlist: CustomerListItem[]
  insights: Insight[]
  model: ChurnModelInfo | null
}

function lastTwo<T>(items: T[]): [T, T] | null {
  if (items.length < 2) return null
  return [items[items.length - 2], items[items.length - 1]]
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const [summary, trend, risk, cities, customers, insights, model] = await Promise.all([
        getDashboardSummary(),
        getChurnTrend(),
        getRiskDistribution(),
        getRevenueByCity(),
        getCustomers({ limit: 8, sort_by: 'churn_probability', sort_dir: 'desc' }),
        getDashboardInsights(),
        getChurnModel().catch(() => null),
      ])
      setData({
        summary,
        trend,
        risk,
        cities,
        watchlist: customers.items,
        insights: insights.insights ?? [],
        model,
      })
    } catch (err) {
      setData(null)
      setError(getErrorMessage(err, 'Could not reach the RetainIQ API. Start the FastAPI server and try again.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const pair = data ? lastTwo(data.trend) : null
  const activeTrend = pair ? monthOverMonth(pair[1].active_customers, pair[0].active_customers) : null
  const churnedTrend = pair ? monthOverMonth(pair[1].churned_customers, pair[0].churned_customers) : null
  const churnRateTrend = pair ? monthOverMonth(pair[1].churn_rate, pair[0].churn_rate) : null

  const riskChart = data
    ? [
        { name: 'Low', value: data.risk.low },
        { name: 'Medium', value: data.risk.medium },
        { name: 'High', value: data.risk.high },
        { name: 'Critical', value: data.risk.critical },
      ].filter((row) => row.value > 0)
    : []

  const riskTotal = riskChart.reduce((sum, row) => sum + row.value, 0)
  const elevatedShare = data
    ? (data.risk.high + data.risk.critical) / Math.max(data.summary.total_customers, 1)
    : 0

  const trendChart =
    data?.trend.map((point) => ({
      ...point,
      label: formatMonth(point.month),
      ratePct: Number((point.churn_rate * 100).toFixed(1)),
    })) ?? []

  const churnSpark = trendChart.map((p) => p.ratePct)
  const activeSpark = data?.trend.map((p) => p.active_customers) ?? []
  const churnedSpark = data?.trend.map((p) => p.churned_customers) ?? []

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        kicker="Overview"
        title="Retention command center"
        subtitle="Live churn risk, revenue exposure, and the customers that need an intervention now."
        action={
          <button type="button" onClick={() => void load()} className="btn-secondary">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        }
      />

      {loading ? <LoadingState variant="dashboard" label="Loading dashboard" /> : null}

      {error && !loading ? (
        <EmptyState
          title="Dashboard data unavailable"
          description={error}
          action={
            <button type="button" onClick={() => void load()} className="btn-primary">
              Retry
            </button>
          }
        />
      ) : null}

      {data && !loading ? (
        <>
          <div className="kpi-stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <KpiCard
              label="Total customers"
              value={formatNumber(data.summary.total_customers)}
              hint={`${formatNumber(data.summary.active_customers)} active in last 30 days`}
              icon={<Users size={16} />}
              trend={
                activeTrend == null ? null : { value: activeTrend, label: 'active vs last month' }
              }
              sparkline={activeSpark}
            />
            <KpiCard
              label="At-risk customers"
              value={formatNumber(data.summary.at_risk_customers)}
              hint={`${formatNumber(data.summary.high_risk_customers)} high or critical`}
              icon={<ShieldAlert size={16} />}
              tone="danger"
              trend={
                churnedTrend == null
                  ? null
                  : { value: churnedTrend, label: 'churned vs last month', invert: true }
              }
              sparkline={churnedSpark}
            />
            <KpiCard
              label="Churn rate"
              value={formatPercent(data.summary.churn_rate)}
              hint="Average ML-predicted 30-day lapse probability"
              icon={<Activity size={16} />}
              tone="warning"
              trend={
                churnRateTrend == null
                  ? null
                  : { value: churnRateTrend, label: 'vs last month', invert: true }
              }
              sparkline={churnSpark}
            />
            <KpiCard
              label="Revenue at risk"
              value={formatINR(data.summary.revenue_at_risk)}
              hint={`${formatPercent(elevatedShare)} of book is high / critical`}
              icon={<IndianRupee size={16} />}
              tone="danger"
            />
            <KpiCard
              label="Average customer LTV"
              value={formatINR(data.summary.average_ltv)}
              hint="Mean lifetime spend per customer"
              icon={<Wallet size={16} />}
              tone="success"
            />
          </div>

          {data.model ? <ModelCard model={data.model} /> : null}

          {data.insights.length > 0 ? (
            <section className="card overflow-hidden">
              <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-4">
                <div className="mt-0.5 rounded-md bg-slate-100 p-1.5 text-slate-500">
                  <Sparkles size={14} strokeWidth={1.75} aria-hidden />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">AI Retention Insights</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Gradient-boosted 30-day lapse model on live order features — not a language model.
                  </p>
                </div>
              </div>
              <ol className="divide-y divide-slate-100">
                {data.insights.map((insight, index) => (
                  <li key={insight.text} className="flex gap-4 px-5 py-3.5">
                    <span className="mt-0.5 w-6 shrink-0 text-[11px] font-semibold tabular-nums text-slate-400">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <p className="text-sm leading-relaxed text-slate-700">{insight.text}</p>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          <div className="grid gap-4 xl:grid-cols-3">
            <ChartCard
              className="xl:col-span-2"
              title="Churn trend"
              subtitle="Share of last month’s active customers who did not order this month"
            >
              {trendChart.length === 0 ? (
                <EmptyState compact title="No trend yet" description="Month-on-month churn appears after the first complete month of orders." />
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendChart} margin={{ top: 12, right: 12, left: 4, bottom: 0 }}>
                      <CartesianGrid stroke="#e2e8f0" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        width={40}
                        tickFormatter={(v: number) => `${v}%`}
                      />
                      <Tooltip
                        contentStyle={chartTooltipStyle}
                        formatter={(value) => [`${value}%`, 'Churn rate']}
                        labelFormatter={(_, payload) => {
                          const row = payload?.[0]?.payload as (typeof trendChart)[number] | undefined
                          return row
                            ? `${row.label} · ${formatNumber(row.churned_customers)} churned`
                            : ''
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="ratePct"
                        name="Churn rate"
                        stroke="#334155"
                        strokeWidth={2.25}
                        dot={{ r: 3.5, fill: '#334155', stroke: '#fff', strokeWidth: 2 }}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard title="Customer risk distribution" subtitle="Current book by churn band">
              {riskChart.length === 0 ? (
                <EmptyState compact title="No risk mix" description="Risk bands appear once customer metrics are seeded." />
              ) : (
                <div className="relative h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={riskChart}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={62}
                        outerRadius={88}
                        paddingAngle={2}
                        stroke="#fff"
                        strokeWidth={2}
                      >
                        {riskChart.map((entry) => (
                          <Cell key={entry.name} fill={RISK_COLORS[entry.name]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={chartTooltipStyle}
                        formatter={(value, name) => [formatNumber(Number(value)), String(name)]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-x-0 top-[34%] text-center">
                    <p className="text-xl font-semibold tabular-nums text-slate-900">{formatNumber(riskTotal)}</p>
                    <p className="text-[11px] text-slate-500">customers</p>
                  </div>
                  <div className="absolute inset-x-0 bottom-1 flex flex-wrap justify-center gap-x-3 gap-y-1">
                    {riskChart.map((entry) => (
                      <span key={entry.name} className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <span className="h-2 w-2 rounded-full" style={{ background: RISK_COLORS[entry.name] }} />
                        {entry.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </ChartCard>
          </div>

          <div className="grid gap-4 xl:grid-cols-5">
            <ChartCard
              className="xl:col-span-2"
              title="Revenue at risk by city"
              subtitle="Where exposure is concentrated"
            >
              {data.cities.length === 0 ? (
                <EmptyState compact title="No city exposure" description="City revenue at risk appears after metrics are computed." />
              ) : (
                <div className="h-[22rem]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.cities}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                    >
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
                        dataKey="city"
                        width={92}
                        tick={{ fill: '#334155', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={chartTooltipStyle}
                        formatter={(value, _, item) => [
                          formatINR(Number(value)),
                          `${formatNumber(item.payload.customers)} customers`,
                        ]}
                      />
                      <Bar
                        dataKey="revenue_at_risk"
                        name="Revenue at risk"
                        fill="#1e293b"
                        radius={[0, 6, 6, 0]}
                        maxBarSize={18}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard
              className="xl:col-span-3"
              title="Highest risk customers"
              subtitle="Top 8 by predicted churn probability"
              flush
              action={
                <button type="button" onClick={() => navigate('/churn-radar')} className="btn-link">
                  View all
                </button>
              }
            >
              {data.watchlist.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    compact
                    title="No customers yet"
                    description="Seed the database to populate the watchlist."
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="table-grid min-w-[720px]">
                    <thead>
                      <tr>
                        <th scope="col">Customer</th>
                        <th scope="col">City</th>
                        <th scope="col">Risk</th>
                        <th scope="col">Churn probability</th>
                        <th scope="col" className="text-right">
                          Revenue at risk
                        </th>
                        <th scope="col" className="text-right">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.watchlist.map((customer) => (
                        <CustomerRow key={customer.id} customer={customer} />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </ChartCard>
          </div>
        </>
      ) : null}
    </div>
  )
}
