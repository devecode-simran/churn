import { useEffect, useState } from 'react'
import { getHealth } from '../services/api'

export type ApiHealthState = 'checking' | 'ok' | 'down'

export function useApiHealth() {
  const [status, setStatus] = useState<ApiHealthState>('checking')

  useEffect(() => {
    let cancelled = false
    getHealth()
      .then((data) => {
        if (!cancelled) setStatus(data.database === 'disconnected' ? 'down' : 'ok')
      })
      .catch(() => {
        if (!cancelled) setStatus('down')
      })
    return () => {
      cancelled = true
    }
  }, [])

  return status
}
