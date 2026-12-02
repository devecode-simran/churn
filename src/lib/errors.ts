import axios from 'axios'

export function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return 'The API timed out. Confirm the RetainIQ backend is running.'
    }
    if (!error.response) {
      return 'Could not reach the RetainIQ API. Confirm VITE_API_URL and that the backend is live.'
    }
    const detail = error.response.data?.detail
    if (typeof detail === 'string' && detail.trim()) return detail
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}
