import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FlaskConical, Loader2 } from 'lucide-react'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import PageHeader from '../components/PageHeader'
import { runSimulator } from '../services/api'
import { getErrorMessage } from '../lib/errors'
import { formatINR, formatNumber, formatPercent, formatRoi } from '../lib/format'
import type { SimulatorOut } from '../types'

const CITIES = ['Bangalore', 'Hyderabad', 'Mumbai', 'Delhi', 'Pune', 'Chennai', 'Kolkata']
const SEGMENTS = ['New', 'Occasional', 'Regular', 'Frequent', 'Loyal', 'At Risk']
const RISKS = ['Critical', 'High', 'Medium']

const INTERVENTIONS = [
  { value: 'NO_ACTION', label: 'No Action' },
  { value: '₹50 COUPON', label: '₹50 Coupon' },
  { value: '₹100 COUPON', label: '₹100 Coupon' },
  { value: 'FREE DELIVERY', label: 'Free Delivery' },
  { value: 'PERSONALIZED RECOMMENDATION', label: 'Personalized Recommendation' },
  { value: 'PUSH NOTIFICATION', label: 'Push Notification' },
] as const

const COMPARE = ['NO_ACTION', '₹50 COUPON', '₹100 COUPON', 'FREE DELIVERY'] as const

function labelFor(value: string) {
  return INTERVENTIONS.find((item) => item.value === value)?.label ?? value
}

function explain(winner: string, result: SimulatorOut, cohort: string) {
  const inc = formatPercent(result.incremental_retention)
  const cost = formatINR(result.campaign_cost)
  const recovered = formatINR(result.revenue_recovered)
  const name = labelFor(winner)

  if (winner === 'NO_ACTION') {
    return `No Action is recommended for ${cohort} because paid interventions do not beat campaign cost here (net value ${formatINR(result.net_value)}).`
  }
  if (winner.includes('COUPON')) {
    return `${name} is recommended because this segment shows high price sensitivity and the estimated incremental retention (${inc}) outweighs the campaign cost of ${cost}.`
  }
  if (winner === 'FREE DELIVERY') {
    return `Free Delivery is recommended for ${cohort} because delivery experience is a likely churn driver, and recovered revenue of ${recovered} exceeds campaign cost.`
  }
  return `${name} is recommended for ${cohort} because incremental retention of ${inc} produces net value of ${formatINR(result.net_value)}.`
}

function ResultStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card px-4 py-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">{value}</p>
    </div>
  )
}

const selectClass = 'field mt-1.5 h-10 w-full px-3'

export default function Simulator() {
  const [params] = useSearchParams()
  const initialIntervention = INTERVENTIONS.some((item) => item.value === params.get('intervention'))
    ? (params.get('intervention') as string)
    : '₹100 COUPON'
  const [risk, setRisk] = useState(params.get('risk_level') ?? '')
  const [city, setCity] = useState(params.get('city') ?? '')
  const [segment, setSegment] = useState(params.get('segment') ?? '')
  const [intervention, setIntervention] = useState(initialIntervention)
  const [result, setResult] = useState<SimulatorOut | null>(null)
  const [comparison, setComparison] = useState<Record<string, SimulatorOut>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasRun, setHasRun] = useState(false)

  const cohort = useMemo(() => {
    const parts = [risk || 'the full book', segment, city].filter(Boolean)
    return parts.join(' · ')
  }, [risk, segment, city])

  async function simulate(selected = intervention) {
    setLoading(true)
    setError(null)
    try {
      const payload = {
        risk_level: risk || null,
        city: city || null,
        segment: segment || null,
      }
      const unique = Array.from(new Set([selected, ...COMPARE]))
      const rows = await Promise.all(
        unique.map(async (name) => {
          const data = await runSimulator({ ...payload, intervention: name })
          return [name, data] as const
        }),
      )
      const map: Record<string, SimulatorOut> = {}
      for (const [name, data] of rows) map[name] = data
      setComparison(Object.fromEntries(COMPARE.map((name) => [name, map[name]])))
      setResult(map[selected])
      setHasRun(true)
    } catch (err) {
      setResult(null)
      setComparison({})
      setError(getErrorMessage(err, 'Could not run the simulation. Start the FastAPI server and try again.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (params.get('intervention') || params.get('risk_level') || params.get('city') || params.get('segment')) {
      void simulate(params.get('intervention') || intervention)
    }
    // Prefill-from-360 only on first mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const recommended = useMemo(() => {
    const rows = COMPARE.map((name) => ({ name, data: comparison[name] })).filter((row) => row.data)
    if (rows.length === 0) return null
    return rows.reduce((best, row) => (row.data.net_value > best.data.net_value ? row : best)).name
  }, [comparison])

  const recommendedResult = recommended ? comparison[recommended] : null

  const riskOptions = RISKS.includes(risk) || risk === '' ? RISKS : [risk, ...RISKS]

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        kicker="Decision support"
        title="Retention Strategy Simulator"
        subtitle="Estimate retention, revenue recovery and ROI before launching a campaign."
      />

      <div className="grid items-start gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="card p-5 xl:sticky xl:top-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Campaign setup</p>
          <p className="mt-1 text-sm text-slate-500">Choose a cohort, then a save action.</p>

          <label className="mt-5 block text-xs font-medium text-slate-600">
            Risk level
            <select value={risk} onChange={(e) => setRisk(e.target.value)} className={selectClass}>
              <option value="">All</option>
              {riskOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-4 block text-xs font-medium text-slate-600">
            City
            <select value={city} onChange={(e) => setCity(e.target.value)} className={selectClass}>
              <option value="">All</option>
              {CITIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-4 block text-xs font-medium text-slate-600">
            Segment
            <select value={segment} onChange={(e) => setSegment(e.target.value)} className={selectClass}>
              <option value="">All</option>
              {SEGMENTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <p className="mt-5 text-xs font-medium text-slate-600">Intervention</p>
          <div className="mt-2 space-y-1.5">
            {INTERVENTIONS.map((item) => (
              <label
                key={item.value}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  intervention === item.value
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="intervention"
                  className="sr-only"
                  checked={intervention === item.value}
                  onChange={() => setIntervention(item.value)}
                />
                {item.label}
              </label>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void simulate()}
            disabled={loading}
            className="btn-primary mt-5 h-10 w-full"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <FlaskConical size={16} />}
            Simulate strategy
          </button>
        </aside>

        <div className="space-y-5">
          {error ? (
            <EmptyState
              title="Simulation failed"
              description={error}
              action={
                <button type="button" onClick={() => void simulate()} className="btn-primary">
                  Retry
                </button>
              }
            />
          ) : null}

          {!hasRun && !loading && !error ? (
            <EmptyState
              title="No strategy simulated yet"
              description="Set risk, city and segment, pick an intervention, then run Simulate strategy. Results are calculated live from PostgreSQL."
            />
          ) : null}

          {loading ? <LoadingState variant="simulator" label="Running simulation" /> : null}

          {result && !loading ? (
            <>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Simulated outcome · {labelFor(intervention)}
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  <ResultStat label="Customers targeted" value={formatNumber(result.customers_targeted)} />
                  <ResultStat label="Baseline retention" value={formatPercent(result.baseline_retention)} />
                  <ResultStat label="Projected retention" value={formatPercent(result.projected_retention)} />
                  <ResultStat label="Incremental retention" value={formatPercent(result.incremental_retention)} />
                  <ResultStat
                    label="Customers retained"
                    value={formatNumber(Math.round(result.customers_retained))}
                  />
                  <ResultStat label="Revenue recovered" value={formatINR(result.revenue_recovered)} />
                  <ResultStat label="Campaign cost" value={formatINR(result.campaign_cost)} />
                  <ResultStat label="Net value" value={formatINR(result.net_value)} />
                  <ResultStat label="ROI" value={result.campaign_cost > 0 ? formatRoi(result.roi) : '—'} />
                </div>
              </div>

              <section>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Intervention comparison
                </p>
                <p className="mt-1 text-sm text-slate-500">Same cohort, four strategies — pick on net value.</p>
                <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                  {COMPARE.map((name) => {
                    const data = comparison[name]
                    if (!data) return null
                    const isBest = name === recommended
                    return (
                      <button
                        type="button"
                        key={name}
                        onClick={() => {
                          setIntervention(name)
                          setResult(data)
                        }}
                        className={`rounded-xl border p-4 text-left transition-colors ${
                          isBest
                            ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                            : name === intervention
                              ? 'border-slate-400 bg-white'
                              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900">{labelFor(name)}</p>
                          {isBest ? (
                            <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                              Recommended
                            </span>
                          ) : null}
                        </div>
                        <dl className="mt-3 space-y-1.5 text-xs text-slate-600">
                          <div className="flex justify-between">
                            <dt>Projected retention</dt>
                            <dd className="font-semibold text-slate-900">{formatPercent(data.projected_retention)}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt>Revenue recovered</dt>
                            <dd className="font-semibold text-slate-900">{formatINR(data.revenue_recovered)}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt>Cost</dt>
                            <dd className="font-semibold text-slate-900">{formatINR(data.campaign_cost)}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt>ROI</dt>
                            <dd className="font-semibold text-slate-900">
                              {data.campaign_cost > 0 ? formatRoi(data.roi) : '—'}
                            </dd>
                          </div>
                        </dl>
                      </button>
                    )
                  })}
                </div>
                {recommended && recommendedResult ? (
                  <p className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-700">
                    {explain(recommended, recommendedResult, cohort)}
                  </p>
                ) : null}
              </section>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
