interface ActionPillProps {
  action: string
}

export default function ActionPill({ action }: ActionPillProps) {
  const muted = action === 'NO_ACTION'
  return (
    <span
      className={`inline-flex max-w-[12rem] truncate rounded-md px-2 py-1 text-[11px] font-medium ${
        muted
          ? 'bg-slate-50 text-slate-500 ring-1 ring-slate-200'
          : 'bg-slate-100 text-slate-800 ring-1 ring-slate-200'
      }`}
      title={action}
    >
      {action}
    </span>
  )
}
