import type { ReactNode } from 'react'
import { Inbox } from 'lucide-react'

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
  compact?: boolean
}

export default function EmptyState({ title, description, action, compact = false }: EmptyStateProps) {
  return (
    <div
      className={`mx-auto flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 text-center ${
        compact ? 'px-4 py-10' : 'px-6 py-14'
      }`}
    >
      <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-400 ring-1 ring-slate-200">
        <Inbox size={16} />
      </span>
      <p className="text-sm font-medium text-slate-800">{title}</p>
      {description ? <p className="mt-1 max-w-md text-sm leading-relaxed text-slate-500">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
