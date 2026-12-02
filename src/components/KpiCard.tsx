import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { formatSignedPercent } from '../lib/format'

export interface KpiTrend {
  value: number
  label?: string
  invert?: boolean
}

interface KpiCardProps {
  label: string
  value: string
  hint?: string
  icon: ReactNode
  tone?: 'default' | 'warning' | 'danger' | 'success'
  trend?: KpiTrend | null
  sparkline?: number[]
}

const tones = {
  default: 'bg-slate-50 text-slate-700',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-rose-50 text-rose-700',
  success: 'bg-emerald-50 text-emerald-700',
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const w = 72
  const h = 28
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w
      const y = h - ((v - min) / span) * (h - 4) - 2
      return `${x},${y}`
    })
    .join(' ')

  return (
    <svg width={w} height={h} className="text-slate-300" aria-hidden>
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
        strokeLinecap="round"
        points={points}
      />
    </svg>
  )
}

export default function KpiCard({
  label,
  value,
  hint,
  icon,
  tone = 'default',
  trend,
  sparkline,
}: KpiCardProps) {
  const up = (trend?.value ?? 0) > 0.001
  const down = (trend?.value ?? 0) < -0.001
  const good = trend?.invert ? down : up
  const bad = trend?.invert ? up : down
  const trendCls = good ? 'text-emerald-700 bg-emerald-50' : bad ? 'text-rose-700 bg-rose-50' : 'text-slate-500 bg-slate-50'
  const TrendIcon = up ? ArrowUpRight : down ? ArrowDownRight : Minus
  const trendText =
    trend == null ? null : `${formatSignedPercent(trend.value)} ${trend.label ?? 'vs last month'}`

  return (
    <div className="card card-hover min-h-[148px] p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-slate-500">{label}</p>
        <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}>
          {icon}
        </span>
      </div>
      <p className="mt-3 text-[1.65rem] font-semibold tracking-tight text-slate-900 tabular-nums">{value}</p>
      <div className="mt-2.5 flex items-end justify-between gap-2">
        <div className="min-w-0">
          {trendText ? (
            <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium ${trendCls}`}>
              <TrendIcon size={12} />
              {trendText}
            </span>
          ) : null}
          {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
        </div>
        {sparkline && sparkline.length > 1 ? <Sparkline values={sparkline} /> : null}
      </div>
    </div>
  )
}
