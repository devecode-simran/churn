import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  message: string | null
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { message: null }

  static getDerivedStateFromError(error: Error): State {
    return { message: error.message || 'Something went wrong' }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('RetainIQ UI error', error, info.componentStack)
  }

  render() {
    if (this.state.message) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#f4f7fb] px-6">
          <div className="card max-w-md p-8 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              RetainIQ
            </p>
            <h1 className="mt-2 text-xl font-semibold text-slate-900">This view failed to render</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">{this.state.message}</p>
            <button type="button" className="btn-primary mt-5" onClick={() => window.location.reload()}>
              Reload
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
