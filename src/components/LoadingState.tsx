interface LoadingStateProps {
  label?: string
  rows?: number
  variant?: 'list' | 'dashboard' | 'customer' | 'radar' | 'simulator'
  kpis?: number
}

function Pulse({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-xl bg-slate-100 ${className}`} />
}

export default function LoadingState({
  label = 'Loading',
  rows = 4,
  variant = 'list',
  kpis = 5,
}: LoadingStateProps) {
  if (variant === 'customer') {
    return (
      <div className="space-y-4" role="status" aria-label={label}>
        <Pulse className="h-20" />
        <div className="grid gap-4 xl:grid-cols-5">
          <Pulse className="h-56 xl:col-span-3" />
          <div className="grid gap-4 xl:col-span-2">
            <Pulse className="h-[104px]" />
            <Pulse className="h-[104px]" />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Pulse key={i} className="h-28" />
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-5">
          <Pulse className="h-64 xl:col-span-2" />
          <Pulse className="h-64 xl:col-span-3" />
        </div>
      </div>
    )
  }

  if (variant === 'dashboard') {
    return (
      <div className="space-y-4" role="status" aria-label={label}>
        <div className={`grid gap-4 sm:grid-cols-2 ${kpis >= 5 ? 'xl:grid-cols-5' : 'xl:grid-cols-4'}`}>
          {Array.from({ length: kpis }).map((_, i) => (
            <Pulse key={i} className="h-[132px]" />
          ))}
        </div>
        <Pulse className="h-48" />
        <div className="grid gap-4 xl:grid-cols-3">
          <Pulse className="h-80 xl:col-span-2" />
          <Pulse className="h-80" />
        </div>
        <div className="grid gap-4 xl:grid-cols-5">
          <Pulse className="h-80 xl:col-span-2" />
          <Pulse className="h-80 xl:col-span-3" />
        </div>
      </div>
    )
  }

  if (variant === 'radar') {
    return (
      <div className="space-y-4" role="status" aria-label={label}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Pulse key={i} className="h-[132px]" />
          ))}
        </div>
        <div className="card overflow-hidden p-4">
          <Pulse className="mb-3 h-9" />
          {Array.from({ length: rows }).map((_, i) => (
            <Pulse key={i} className="mb-2 h-14 last:mb-0" />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'simulator') {
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label={label}>
        {Array.from({ length: 9 }).map((_, i) => (
          <Pulse key={i} className="h-24" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-2" role="status" aria-label={label}>
      {Array.from({ length: rows }).map((_, i) => (
        <Pulse key={i} className="h-14" />
      ))}
    </div>
  )
}
