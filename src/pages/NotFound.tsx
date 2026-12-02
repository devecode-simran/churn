import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        That route is not part of the retention workspace. Head back to the command center.
      </p>
      <Link to="/dashboard" className="btn-primary mt-6">
        Go to dashboard
      </Link>
    </div>
  )
}
