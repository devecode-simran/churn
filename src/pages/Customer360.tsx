import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import {
  ArrowLeft,
  FlaskConical,
  IndianRupee,
  Mail,
  MapPin,
  Sparkles,
  Wallet,
} from 'lucide-react'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import RiskBadge from '../components/RiskBadge'
import { getCustomer, getRecommendation } from '../services/api'
import { getErrorMessage } from '../lib/errors'
import { formatINR, formatNumber, formatPercent, formatRecency, formatRoi } from '../lib/format'
import type { CustomerDetail, RecommendationOut } from '../types'

const RISK_RING: Record<string, string> = {
  Low: '#059669',
  Medium: '#d97706',
  High: '#ea580c',
  Critical: '#e11d48',
}

function initials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function RiskRing({ value, risk }: { value: number; risk: string }) {
  const size = 148
  const stroke = 12
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = Math.min(Math.max(value, 0), 1)
  const color = RISK_RING[risk] ?? '#64748b'

  return (
    <div className="relative h-[148px] w-[148px]">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tracking-tight text-slate-900">{formatPercent(value, 0)}</span>
        <span className="text-[11px] text-slate-500">churn risk</span>
      </div>
    </div>
  )
}

function HealthCard({
  label,
  value,
  hint,
  fill,
  invert = false,
}: {
  label: string
  value: string
  hint?: string
  fill: number
  invert?: boolean
}) {
  const width = Math.min(Math.max(fill, 0), 1) * 100
  const bar = invert
    ? fill > 0.45
      ? 'bg-rose-500'
      : fill > 0.25
        ? 'bg-amber-500'
        : 'bg-emerald-500'
    : fill > 0.55
      ? 'bg-emerald-500'
      : fill > 0.3
        ? 'bg-amber-500'
        : 'bg-slate-400'

  return (
    <div className="card p-4">
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400">{label}</p>
      <p className="mt-2 text-lg font-semibold tabular-nums text-slate-900">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  )
}

function reasonTone(index: number) {
  if (index === 0) return { dot: 'bg-rose-500', label: 'text-rose-700' }
  if (index <= 2) return { dot: 'bg-orange-500', label: 'text-orange-700' }
  return { dot: 'bg-amber-400', label: 'text-amber-700' }
}

export default function Customer360() {
  const { id } = useParams()
  const navigate = useNavigate()
  const customerId = Number(id)
  const [customer, setCustomer] = useState<CustomerDetail | null>(null)
  const [rec, setRec] = useState<RecommendationOut | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!Number.isFinite(customerId)) {
      setError('Customer not found')
      setLoading(false)
      return
    }
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const [profile, recommendation] = await Promise.all([
          getCustomer(customerId),
          getRecommendation(customerId),
        ])
        if (cancelled) return
        setCustomer(profile)
        setRec(recommendation)
      } catch (err) {
        if (cancelled) return
        setCustomer(null)
        setRec(null)
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setError('This customer does not exist.')
        } else {
          setError(getErrorMessage(err, 'Could not load this customer from the RetainIQ API.'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [customerId])

  const m = customer?.metrics
  const orderDrop =
    m && m.orders_previous_30_days > 0
      ? (m.orders_previous_30_days - m.orders_last_30_days) / m.orders_previous_30_days
      : 0

  const simulatorHref = customer
    ? `/simulator?risk_level=${encodeURIComponent(customer.churn_risk)}&city=${encodeURIComponent(customer.city ?? '')}&segment=${encodeURIComponent(customer.segment ?? '')}&intervention=${encodeURIComponent(rec?.intervention ?? '')}`
    : '/simulator'

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/churn-radar')}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-slate-500 transition-colors duration-200 hover:text-slate-800"
        >
          <ArrowLeft size={14} />
          Back to radar
        </button>
        <Link to="/customers" className="btn-link text-sm">
          All customers
        </Link>
      </div>

      {loading ? <LoadingState variant="customer" label="Loading customer" /> : null}

      {error && !loading ? (
        <EmptyState
          title="Customer unavailable"
          description={error}
          action={
            <Link to="/churn-radar" className="btn-primary">
              Back to radar
            </Link>
          }
        />
      ) : null}

      {customer && m && !loading ? (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-lg font-semibold text-white">
                {initials(customer.name)}
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-400">Customer 360</p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{customer.name}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={13} />
                    {customer.city ?? '—'}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-slate-300" />
                  <span>{customer.segment ?? 'Unsegmented'}</span>
                  <span className="h-1 w-1 rounded-full bg-slate-300" />
                  <span className="inline-flex items-center gap-1">
                    <Mail size={13} />
                    {customer.email}
                  </span>
                </div>
              </div>
            </div>
            <RiskBadge risk={customer.churn_risk} size="lg" />
          </div>

          <div className="grid gap-4 xl:grid-cols-5">
            <section className="card p-6 xl:col-span-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Churn risk</p>
              <div className="mt-5 flex flex-wrap items-center gap-8">
                <RiskRing value={customer.churn_probability} risk={customer.churn_risk} />
                <div className="min-w-[180px] space-y-4">
                  <div>
                    <p className="text-xs text-slate-500">Churn probability</p>
                    <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                      {formatPercent(customer.churn_probability)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Risk level</p>
                    <div className="mt-2">
                      <RiskBadge risk={customer.churn_risk} size="lg" />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid gap-4 xl:col-span-2">
              <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-5">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-700">
                  <IndianRupee size={12} />
                  Revenue at risk
                </p>
                <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                  {formatINR(customer.revenue_at_risk)}
                </p>
                <p className="mt-1 text-xs text-slate-500">Next-30-day spend that churn would take with it</p>
              </div>
              <div className="card p-5">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  <Wallet size={12} />
                  Customer lifetime value
                </p>
                <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                  {formatINR(m.total_spend)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatNumber(m.orders_last_30_days + m.orders_previous_30_days)} orders in the last 60 days
                </p>
              </div>
            </div>
          </div>

          <section>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Customer health</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <HealthCard
                label="Recency"
                value={formatRecency(m.recency_days)}
                hint={`${formatNumber(m.recency_days)} days since last order`}
                fill={Math.min(m.recency_days / 60, 1)}
                invert
              />
              <HealthCard
                label="Orders / 30 days"
                value={formatNumber(m.orders_last_30_days)}
                hint={`${formatNumber(m.orders_previous_30_days)} in the prior 30 days`}
                fill={m.orders_last_30_days / Math.max(m.orders_previous_30_days, m.orders_last_30_days, 4)}
              />
              <HealthCard
                label="Average order value"
                value={formatINR(m.average_order_value)}
                hint={
                  orderDrop > 0
                    ? `Frequency down ${formatPercent(orderDrop, 0)} vs prior month`
                    : 'Completed-order AOV'
                }
                fill={Math.min(m.average_order_value / 1200, 1)}
              />
              <HealthCard
                label="Cancellation rate"
                value={formatPercent(m.cancellation_rate)}
                fill={m.cancellation_rate}
                invert
              />
              <HealthCard
                label="Late delivery rate"
                value={formatPercent(m.late_delivery_rate)}
                fill={m.late_delivery_rate}
                invert
              />
              <HealthCard
                label="Cart abandonment rate"
                value={formatPercent(m.cart_abandonment_rate)}
                fill={m.cart_abandonment_rate}
                invert
              />
            </div>
          </section>

          <div className="grid gap-4 xl:grid-cols-5">
            <section className="card p-6 xl:col-span-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Why is this customer at risk?
              </p>
              {customer.top_churn_reasons.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">No standout risk drivers on this account.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {customer.top_churn_reasons.map((reason, index) => {
                    const tone = reasonTone(index)
                    return (
                      <li key={reason} className="flex items-start gap-3">
                        <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${tone.dot}`} />
                        <span className={`text-sm font-medium ${tone.label}`}>{reason}</span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>

            {rec ? (
              <section className="card relative overflow-hidden bg-slate-900 p-6 text-white xl:col-span-3">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  <Sparkles size={12} />
                  Recommended action
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight">{rec.intervention}</h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">{rec.reason}</p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-xl bg-white/5 px-4 py-3 ring-1 ring-white/10">
                    <p className="text-[11px] text-slate-400">Expected retention</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums">{formatPercent(rec.estimated_retention_probability)}</p>
                  </div>
                  <div className="rounded-xl bg-white/5 px-4 py-3 ring-1 ring-white/10">
                    <p className="text-[11px] text-slate-400">Revenue recovered</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums">{formatINR(rec.estimated_revenue_recovered)}</p>
                  </div>
                  <div className="rounded-xl bg-white/5 px-4 py-3 ring-1 ring-white/10">
                    <p className="text-[11px] text-slate-400">Intervention cost</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums">{formatINR(rec.intervention_cost)}</p>
                  </div>
                  <div className="rounded-xl bg-white/5 px-4 py-3 ring-1 ring-white/10">
                    <p className="text-[11px] text-slate-400">Net value</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums">{formatINR(rec.net_value)}</p>
                  </div>
                  <div className="rounded-xl bg-white/10 px-4 py-3 ring-1 ring-white/10 sm:col-span-2 lg:col-span-1">
                    <p className="text-[11px] text-slate-400">ROI</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums">
                      {rec.intervention_cost > 0 ? formatRoi(rec.roi) : '—'}
                    </p>
                  </div>
                </div>

                <Link to={simulatorHref} className="btn-primary mt-6 bg-white text-slate-900 hover:bg-slate-100">
                  <FlaskConical size={15} />
                  View in Simulator
                </Link>
              </section>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  )
}
