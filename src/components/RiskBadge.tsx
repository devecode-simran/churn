interface RiskBadgeProps {
  risk: string
  size?: 'sm' | 'lg'
}

const styles: Record<string, string> = {
  Low: 'bg-emerald-50 text-emerald-800 ring-emerald-100',
  Medium: 'bg-amber-50 text-amber-800 ring-amber-100',
  High: 'bg-orange-50 text-orange-800 ring-orange-100',
  Critical: 'bg-rose-50 text-rose-800 ring-rose-100',
}

const dots: Record<string, string> = {
  Low: 'bg-emerald-500',
  Medium: 'bg-amber-500',
  High: 'bg-orange-500',
  Critical: 'bg-rose-500',
}

export default function RiskBadge({ risk, size = 'sm' }: RiskBadgeProps) {
  const cls = styles[risk] ?? 'bg-slate-100 text-slate-600 ring-slate-200'
  const dot = dots[risk] ?? 'bg-slate-400'
  const sizing = size === 'lg' ? 'px-2.5 py-1 text-sm' : 'px-2 py-0.5 text-xs'
  const dotSize = size === 'lg' ? 'h-1.5 w-1.5' : 'h-1.5 w-1.5'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset ${sizing} ${cls}`}
      title={`${risk} risk`}
    >
      <span className={`rounded-full ${dotSize} ${dot}`} aria-hidden />
      {risk}
    </span>
  )
}
